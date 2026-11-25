package main

import (
	_ "embed"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
)

// productsJSON — каталог товаров, встроенный в бинарник при сборке.
//
//go:embed data/products.json
var productsJSON []byte

// Product — один товар каталога. Поля совпадают с тем, что использует сайт.
type Product struct {
	ID              string  `json:"id"`
	Title           string  `json:"title"`
	Category        string  `json:"category"`
	CategoryLabel   string  `json:"categoryLabel"`
	Price           int     `json:"price"`
	DiscountPercent int     `json:"discountPercent"`
	Rating          float64 `json:"rating"`
	Reviews         int     `json:"reviews"`
	IsAvailable     bool    `json:"isAvailable"`
	Year            string  `json:"year"`
	SKU             string  `json:"sku"`
	Image           string  `json:"image"`
	Alt             string  `json:"alt"`
	Description     string  `json:"description"`
}

// allowedCategories — категории, которые понимает и сайт, и API.
var allowedCategories = map[string]struct{}{
	"optics":    {},
	"electrics": {},
	"body":      {},
	"engine":    {},
}

// validate проверяет один товар перед запуском сервера.
func (p Product) validate() error {
	switch {
	case strings.TrimSpace(p.ID) == "":
		return errors.New("не задан id")
	case strings.TrimSpace(p.Title) == "":
		return fmt.Errorf("товар %q: пустое название", p.ID)
	case p.Category == "":
		return fmt.Errorf("товар %q: не задана категория", p.ID)
	case p.CategoryLabel == "":
		return fmt.Errorf("товар %q: не задана подпись категории", p.ID)
	}
	if _, ok := allowedCategories[p.Category]; !ok {
		return fmt.Errorf("товар %q: неизвестная категория %q", p.ID, p.Category)
	}
	switch {
	case p.Price <= 0:
		return fmt.Errorf("товар %q: цена должна быть больше нуля", p.ID)
	case p.DiscountPercent < 0 || p.DiscountPercent > 50:
		return fmt.Errorf("товар %q: скидка должна быть в диапазоне 0..50", p.ID)
	case p.Rating < 0 || p.Rating > 5:
		return fmt.Errorf("товар %q: рейтинг должен быть в диапазоне 0..5", p.ID)
	case p.Reviews < 0:
		return fmt.Errorf("товар %q: число отзывов не может быть отрицательным", p.ID)
	case p.Year == "":
		return fmt.Errorf("товар %q: не указан год выпуска", p.ID)
	case p.SKU == "":
		return fmt.Errorf("товар %q: не указан артикул", p.ID)
	case p.Image == "":
		return fmt.Errorf("товар %q: не указано изображение", p.ID)
	case p.Alt == "":
		return fmt.Errorf("товар %q: не указан alt изображения", p.ID)
	case p.Description == "":
		return fmt.Errorf("товар %q: не указано описание", p.ID)
	}
	return nil
}

// productCatalog — неизменяемый каталог: список для выдачи и индекс по id.
type productCatalog struct {
	items []Product
	byID  map[string]Product
}

// loadProducts читает встроенный JSON и валидирует его. Ошибка здесь
// означает, что сервер не должен стартовать.
func loadProducts() (*productCatalog, error) {
	var items []Product
	if err := json.Unmarshal(productsJSON, &items); err != nil {
		return nil, fmt.Errorf("не удалось разобрать data/products.json: %w", err)
	}
	if len(items) == 0 {
		return nil, errors.New("каталог товаров пуст")
	}

	byID := make(map[string]Product, len(items))
	for i, p := range items {
		if err := p.validate(); err != nil {
			return nil, fmt.Errorf("товар №%d: %w", i+1, err)
		}
		if _, exists := byID[p.ID]; exists {
			return nil, fmt.Errorf("товар №%d: id %q встречается дважды", i+1, p.ID)
		}
		byID[p.ID] = p
	}

	return &productCatalog{items: items, byID: byID}, nil
}

// All возвращает копию списка товаров в исходном порядке.
func (c *productCatalog) All() []Product {
	return append([]Product(nil), c.items...)
}

// Find ищет товар по id.
func (c *productCatalog) Find(id string) (Product, bool) {
	p, ok := c.byID[id]
	return p, ok
}
