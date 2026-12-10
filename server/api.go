package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"
)

const (
	maxOrderBodyBytes = 1 << 20 // 1 МиБ
	jsonContentType   = "application/json; charset=utf-8"
)

var (
	emailPattern = regexp.MustCompile(`^[^@\s]+@[^@\s]+\.[^@\s]+$`)
	phonePattern = regexp.MustCompile(`^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$`)
)

// apiServer — зависимости HTTP-слоя.
type apiServer struct {
	catalog *productCatalog
	orders  *OrderStore
	log     *slog.Logger
}

type healthResponse struct {
	Status  string `json:"status"`
	Service string `json:"service"`
	Time    string `json:"time"`
}

type productListResponse struct {
	Items []Product `json:"items"`
	Total int       `json:"total"`
}

type errorResponse struct {
	Error  string            `json:"error"`
	Fields map[string]string `json:"fields,omitempty"`
}

// orderRequest — тело POST /api/orders. Лишние поля JSON просто игнорируются.
type orderRequest struct {
	Name      string `json:"name"`
	Email     string `json:"email"`
	Phone     string `json:"phone"`
	Date      string `json:"date"`
	Topic     string `json:"topic"`
	Comment   string `json:"comment"`
	Product   string `json:"product"`
	Agreement bool   `json:"agreement"`
}

type orderCreatedResponse struct {
	ID        string `json:"id"`
	CreatedAt string `json:"createdAt"`
	Message   string `json:"message"`
}

// newHandler собирает один ServeMux: API-маршруты и статику.
// Более длинные API-шаблоны имеют приоритет над "/".
func newHandler(catalog *productCatalog, orders *OrderStore, staticDir string, logger *slog.Logger) http.Handler {
	if logger == nil {
		logger = slog.Default()
	}
	api := &apiServer{catalog: catalog, orders: orders, log: logger}

	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/health", api.handleHealth)
	mux.HandleFunc("GET /api/products", api.handleProducts)
	mux.HandleFunc("GET /api/products/{id}", api.handleProduct)
	mux.HandleFunc("POST /api/orders", api.handleCreateOrder)

	// Без этих заглушек запросы с другим методом проваливались бы в
	// статику на "/" и получали 404 вместо 405.
	mux.HandleFunc("/api/health", methodNotAllowed("GET, HEAD, OPTIONS"))
	mux.HandleFunc("/api/products", methodNotAllowed("GET, HEAD, OPTIONS"))
	mux.HandleFunc("/api/products/{id}", methodNotAllowed("GET, HEAD, OPTIONS"))
	mux.HandleFunc("/api/orders", methodNotAllowed("POST, OPTIONS"))

	mux.Handle("/", newStaticHandler(staticDir))

	return securityHeaders(requestLogger(logger, corsMiddleware(mux)))
}

func (a *apiServer) handleHealth(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, healthResponse{
		Status:  "ok",
		Service: "bikes4all-api",
		Time:    time.Now().UTC().Format(time.RFC3339),
	})
}

func (a *apiServer) handleProducts(w http.ResponseWriter, r *http.Request) {
	items, err := filterProducts(a.catalog.All(), r.URL.Query())
	if err != nil {
		writeJSON(w, http.StatusBadRequest, errorResponse{Error: err.Error()})
		return
	}

	writeJSON(w, http.StatusOK, productListResponse{Items: items, Total: len(items)})
}

func (a *apiServer) handleProduct(w http.ResponseWriter, r *http.Request) {
	product, ok := a.catalog.Find(r.PathValue("id"))
	if !ok {
		writeJSON(w, http.StatusNotFound, errorResponse{Error: "товар не найден"})
		return
	}

	writeJSON(w, http.StatusOK, product)
}

func (a *apiServer) handleCreateOrder(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, maxOrderBodyBytes)
	defer r.Body.Close()

	var req orderRequest
	decoder := json.NewDecoder(r.Body)
	if err := decoder.Decode(&req); err != nil {
		var tooLarge *http.MaxBytesError
		if errors.As(err, &tooLarge) {
			writeJSON(w, http.StatusRequestEntityTooLarge, errorResponse{Error: "тело запроса слишком большое"})
			return
		}
		writeJSON(w, http.StatusBadRequest, errorResponse{Error: "некорректный JSON"})
		return
	}
	// Лишние данные после объекта — тоже ошибка формата.
	if err := decoder.Decode(&struct{}{}); !errors.Is(err, io.EOF) {
		writeJSON(w, http.StatusBadRequest, errorResponse{Error: "некорректный JSON"})
		return
	}

	order, fields := validateOrderRequest(req)
	if len(fields) > 0 {
		writeJSON(w, http.StatusBadRequest, errorResponse{
			Error:  "проверьте поля формы",
			Fields: fields,
		})
		return
	}

	saved, err := a.orders.Add(order)
	if err != nil {
		a.log.Error("не удалось сохранить заявку", "error", err)
		writeJSON(w, http.StatusInternalServerError, errorResponse{Error: "внутренняя ошибка сервера"})
		return
	}

	writeJSON(w, http.StatusCreated, orderCreatedResponse{
		ID:        saved.ID,
		CreatedAt: saved.CreatedAt.Format(time.RFC3339),
		Message:   "Заявка принята",
	})
}

// filterProducts применяет q, category, minPrice, maxPrice и sort.
func filterProducts(products []Product, params url.Values) ([]Product, error) {
	sortMode := strings.TrimSpace(params.Get("sort"))
	switch sortMode {
	case "", "price-asc", "price-desc", "title":
	default:
		return nil, fmt.Errorf("неизвестная сортировка %q (доступны: price-asc, price-desc, title)", sortMode)
	}

	minPrice, hasMin, err := parsePriceParam(params, "minPrice")
	if err != nil {
		return nil, err
	}
	maxPrice, hasMax, err := parsePriceParam(params, "maxPrice")
	if err != nil {
		return nil, err
	}
	if hasMin && hasMax && minPrice > maxPrice {
		return nil, errors.New("minPrice не может быть больше maxPrice")
	}

	query := strings.ToLower(strings.TrimSpace(params.Get("q")))
	category := strings.TrimSpace(params.Get("category"))

	filtered := make([]Product, 0, len(products))
	for _, p := range products {
		if query != "" &&
			!strings.Contains(strings.ToLower(p.Title), query) &&
			!strings.Contains(strings.ToLower(p.Description), query) {
			continue
		}
		if category != "" && p.Category != category {
			continue
		}
		if hasMin && p.Price < minPrice {
			continue
		}
		if hasMax && p.Price > maxPrice {
			continue
		}
		filtered = append(filtered, p)
	}

	switch sortMode {
	case "price-asc":
		sort.SliceStable(filtered, func(i, j int) bool { return filtered[i].Price < filtered[j].Price })
	case "price-desc":
		sort.SliceStable(filtered, func(i, j int) bool { return filtered[i].Price > filtered[j].Price })
	case "title":
		sort.SliceStable(filtered, func(i, j int) bool {
			return strings.ToLower(filtered[i].Title) < strings.ToLower(filtered[j].Title)
		})
	}

	return filtered, nil
}

func parsePriceParam(params url.Values, name string) (int, bool, error) {
	raw := strings.TrimSpace(params.Get(name))
	if raw == "" {
		return 0, false, nil
	}
	value, err := strconv.Atoi(raw)
	if err != nil {
		return 0, false, fmt.Errorf("%s должен быть целым числом", name)
	}
	if value < 0 {
		return 0, false, fmt.Errorf("%s не может быть отрицательным", name)
	}
	return value, true, nil
}

// validateOrderRequest возвращает Order и карту ошибок по полям.
func validateOrderRequest(req orderRequest) (Order, map[string]string) {
	fields := make(map[string]string)

	name := strings.TrimSpace(req.Name)
	if count := utf8.RuneCountInString(name); count < 2 || count > 80 {
		fields["name"] = "имя должно содержать от 2 до 80 символов"
	}

	email := strings.TrimSpace(req.Email)
	if !emailPattern.MatchString(email) {
		fields["email"] = "некорректный email"
	}

	phone := strings.TrimSpace(req.Phone)
	if !phonePattern.MatchString(phone) {
		fields["phone"] = "телефон должен быть в формате +7 (900) 000-00-00"
	}

	date := strings.TrimSpace(req.Date)
	if date != "" {
		if _, err := time.Parse("2006-01-02", date); err != nil {
			fields["date"] = "дата должна быть в формате ГГГГ-ММ-ДД"
		}
	}

	topic := strings.TrimSpace(req.Topic)
	switch topic {
	case "product", "consultation", "delivery":
	default:
		fields["topic"] = "тема должна быть одной из: product, consultation, delivery"
	}

	comment := strings.TrimSpace(req.Comment)
	if utf8.RuneCountInString(comment) > 1000 {
		fields["comment"] = "комментарий не должен быть длиннее 1000 символов"
	}

	if !req.Agreement {
		fields["agreement"] = "нужно согласие на обработку персональных данных"
	}

	if len(fields) > 0 {
		return Order{}, fields
	}

	return Order{
		Name:      name,
		Email:     email,
		Phone:     phone,
		Date:      date,
		Topic:     topic,
		Comment:   comment,
		Product:   strings.TrimSpace(req.Product),
		Agreement: req.Agreement,
	}, nil
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", jsonContentType)
	w.WriteHeader(status)

	encoder := json.NewEncoder(w)
	encoder.SetEscapeHTML(false)
	if err := encoder.Encode(payload); err != nil {
		slog.Error("не удалось отправить JSON-ответ", "error", err)
	}
}

func methodNotAllowed(allow string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Allow", allow)
		writeJSON(w, http.StatusMethodNotAllowed, errorResponse{Error: "метод не поддерживается"})
	}
}

// newStaticHandler отдаёт файлы сайта. Отдельные случаи:
//   - /index.html отдаётся напрямую (http.FileServer редиректит его на "/");
//   - неизвестный маршрут без расширения (/catalog, /account) — это путь SPA,
//     поэтому возвращается index.html, а маршрут разбирает React Router;
//   - неизвестный /api/... остаётся 404, а не превращается в страницу сайта.
func newStaticHandler(dir string) http.Handler {
	files := http.FileServer(http.Dir(dir))
	root := http.Dir(dir)
	indexPath := filepath.Join(dir, "index.html")

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/index.html" {
			serveIndexFile(w, r, indexPath)
			return
		}

		if strings.HasPrefix(r.URL.Path, "/api/") {
			http.NotFound(w, r)
			return
		}

		if (r.Method == http.MethodGet || r.Method == http.MethodHead) &&
			filepath.Ext(r.URL.Path) == "" {
			if file, err := root.Open(r.URL.Path); err != nil {
				serveIndexFile(w, r, indexPath)
				return
			} else {
				file.Close()
			}
		}

		files.ServeHTTP(w, r)
	})
}

func serveIndexFile(w http.ResponseWriter, r *http.Request, path string) {
	file, err := os.Open(path)
	if err != nil {
		http.NotFound(w, r)
		return
	}
	defer file.Close()

	info, err := file.Stat()
	if err != nil || info.IsDir() {
		http.NotFound(w, r)
		return
	}
	http.ServeContent(w, r, "index.html", info.ModTime(), file)
}

func securityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Referrer-Policy", "strict-origin-when-cross-origin")
		next.ServeHTTP(w, r)
	})
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if strings.HasPrefix(r.URL.Path, "/api/") {
			w.Header().Set("Access-Control-Allow-Origin", "*")
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

			if r.Method == http.MethodOptions {
				w.WriteHeader(http.StatusNoContent)
				return
			}
		}
		next.ServeHTTP(w, r)
	})
}

func requestLogger(logger *slog.Logger, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		recorder := &statusRecorder{ResponseWriter: w}

		next.ServeHTTP(recorder, r)

		status := recorder.status
		if status == 0 {
			status = http.StatusOK
		}
		logger.Info("http-запрос",
			"method", r.Method,
			"path", r.URL.RequestURI(),
			"status", status,
			"duration", time.Since(start).Round(time.Microsecond),
		)
	})
}

// statusRecorder запоминает код ответа для лога.
type statusRecorder struct {
	http.ResponseWriter
	status int
}

func (r *statusRecorder) WriteHeader(code int) {
	if r.status == 0 {
		r.status = code
	}
	r.ResponseWriter.WriteHeader(code)
}

func (r *statusRecorder) Write(data []byte) (int, error) {
	if r.status == 0 {
		r.status = http.StatusOK
	}
	return r.ResponseWriter.Write(data)
}

// Unwrap помогает http.ResponseController видеть исходный ResponseWriter.
func (r *statusRecorder) Unwrap() http.ResponseWriter {
	return r.ResponseWriter
}
