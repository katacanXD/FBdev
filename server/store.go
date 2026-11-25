package main

import (
	"bytes"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"sync"
	"time"
)

// Order — заявка с формы обратной связи.
type Order struct {
	ID        string    `json:"id"`
	CreatedAt time.Time `json:"createdAt"`
	Name      string    `json:"name"`
	Email     string    `json:"email"`
	Phone     string    `json:"phone"`
	Date      string    `json:"date"`
	Topic     string    `json:"topic"`
	Comment   string    `json:"comment"`
	Product   string    `json:"product"`
	Agreement bool      `json:"agreement"`
}

// OrderStore — простейшее хранилище заявок в JSON-файле.
// Все операции с файлом защищены мьютексом.
type OrderStore struct {
	mu     sync.Mutex
	path   string
	orders []Order
}

// defaultOrdersPath возвращает путь к файлу заявок для каталога статики.
func defaultOrdersPath(staticDir string) string {
	return filepath.Join(staticDir, "data", "orders.json")
}

// NewOrderStore создаёт каталог для файла (если его нет) и читает уже
// сохранённые заявки. Отсутствующий или пустой файл — это пустой список.
func NewOrderStore(path string) (*OrderStore, error) {
	if path == "" {
		return nil, errors.New("не указан путь к файлу заявок")
	}
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		return nil, fmt.Errorf("не удалось создать каталог для заявок: %w", err)
	}

	store := &OrderStore{path: path}

	data, err := os.ReadFile(path)
	if err != nil {
		if errors.Is(err, os.ErrNotExist) {
			return store, nil
		}
		return nil, fmt.Errorf("не удалось прочитать файл заявок %q: %w", path, err)
	}
	if len(bytes.TrimSpace(data)) == 0 {
		return store, nil
	}
	if err := json.Unmarshal(data, &store.orders); err != nil {
		return nil, fmt.Errorf("не удалось разобрать файл заявок %q: %w", path, err)
	}

	return store, nil
}

// Add дописывает заявку и атомарно сохраняет файл: сначала пишем во
// временный файл в том же каталоге, затем подменяем им основной через
// os.Rename.
func (s *OrderStore) Add(order Order) (Order, error) {
	s.mu.Lock()
	defer s.mu.Unlock()

	if order.ID == "" {
		order.ID = newOrderID()
	}
	if order.CreatedAt.IsZero() {
		order.CreatedAt = time.Now().UTC()
	}

	s.orders = append(s.orders, order)
	if err := s.saveLocked(); err != nil {
		// Откатываем добавление, чтобы память и файл не разошлись.
		s.orders = s.orders[:len(s.orders)-1]
		return Order{}, err
	}

	return order, nil
}

// List возвращает копию всех заявок (для тестов и будущих ручек).
func (s *OrderStore) List() []Order {
	s.mu.Lock()
	defer s.mu.Unlock()

	return append([]Order(nil), s.orders...)
}

// saveLocked записывает заявки в файл. Вызывается под s.mu.
func (s *OrderStore) saveLocked() error {
	data, err := json.MarshalIndent(s.orders, "", "  ")
	if err != nil {
		return fmt.Errorf("не удалось сериализовать заявки: %w", err)
	}
	data = append(data, '\n')

	tmp, err := os.CreateTemp(filepath.Dir(s.path), "orders-*.json.tmp")
	if err != nil {
		return fmt.Errorf("не удалось создать временный файл: %w", err)
	}
	tmpName := tmp.Name()
	// Если Rename не выполнился, временный файл нужно убрать.
	defer func() { _ = os.Remove(tmpName) }()

	if _, err := tmp.Write(data); err != nil {
		_ = tmp.Close()
		return fmt.Errorf("не удалось записать заявки: %w", err)
	}
	if err := tmp.Sync(); err != nil {
		_ = tmp.Close()
		return fmt.Errorf("не удалось синхронизировать заявки: %w", err)
	}
	if err := tmp.Close(); err != nil {
		return fmt.Errorf("не удалось закрыть временный файл: %w", err)
	}
	if err := os.Rename(tmpName, s.path); err != nil {
		return fmt.Errorf("не удалось заменить файл заявок: %w", err)
	}

	return nil
}

// newOrderID генерирует читаемый идентификатор: время + случайный хвост.
func newOrderID() string {
	var buf [6]byte
	if _, err := rand.Read(buf[:]); err != nil {
		// crypto/rand практически не падает, но без id заявку сохранять нельзя.
		return fmt.Sprintf("ord_%d", time.Now().UnixNano())
	}

	return fmt.Sprintf("ord_%s_%s", time.Now().UTC().Format("20060102T150405"), hex.EncodeToString(buf[:]))
}
