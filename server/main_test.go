package main

import (
	"bytes"
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

type testServer struct {
	handler    http.Handler
	ordersPath string
}

// newTestServer поднимает API на временном каталоге, чтобы тесты
// не трогали настоящий data/.
func newTestServer(t *testing.T) testServer {
	t.Helper()

	root := t.TempDir()
	catalog, err := loadProducts()
	if err != nil {
		t.Fatalf("loadProducts(): %v", err)
	}

	ordersPath := filepath.Join(root, "data", "orders.json")
	orders, err := NewOrderStore(ordersPath)
	if err != nil {
		t.Fatalf("NewOrderStore(): %v", err)
	}

	logger := slog.New(slog.NewTextHandler(io.Discard, nil))
	handler := newHandler(catalog, orders, root, logger)

	return testServer{handler: handler, ordersPath: ordersPath}
}

func (s testServer) do(t *testing.T, method, target string, body any) *httptest.ResponseRecorder {
	t.Helper()

	var reader io.Reader
	if body != nil {
		data, err := json.Marshal(body)
		if err != nil {
			t.Fatalf("json.Marshal(): %v", err)
		}
		reader = bytes.NewReader(data)
	}

	req := httptest.NewRequest(method, target, reader)
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	rec := httptest.NewRecorder()
	s.handler.ServeHTTP(rec, req)

	return rec
}

func decodeJSON(t *testing.T, rec *httptest.ResponseRecorder, target any) {
	t.Helper()

	if err := json.Unmarshal(rec.Body.Bytes(), target); err != nil {
		t.Fatalf("не удалось разобрать JSON: %v (тело: %q)", err, rec.Body.String())
	}
}

func TestHealth(t *testing.T) {
	s := newTestServer(t)

	rec := s.do(t, http.MethodGet, "/api/health", nil)
	if rec.Code != http.StatusOK {
		t.Fatalf("код = %d, ожидался 200 (тело: %s)", rec.Code, rec.Body.String())
	}
	if got := rec.Header().Get("Content-Type"); got != jsonContentType {
		t.Fatalf("Content-Type = %q, ожидался %q", got, jsonContentType)
	}

	var payload healthResponse
	decodeJSON(t, rec, &payload)
	if payload.Status != "ok" {
		t.Fatalf("status = %q, ожидался \"ok\"", payload.Status)
	}
	if payload.Service != "bikes4all-api" {
		t.Fatalf("service = %q, ожидался \"bikes4all-api\"", payload.Service)
	}
	if _, err := time.Parse(time.RFC3339, payload.Time); err != nil {
		t.Fatalf("time = %q не является RFC3339: %v", payload.Time, err)
	}
}

func TestProducts(t *testing.T) {
	s := newTestServer(t)

	rec := s.do(t, http.MethodGet, "/api/products", nil)
	if rec.Code != http.StatusOK {
		t.Fatalf("код = %d, ожидался 200 (тело: %s)", rec.Code, rec.Body.String())
	}

	var payload productListResponse
	decodeJSON(t, rec, &payload)
	if payload.Total != 7 {
		t.Fatalf("total = %d, ожидалось 7", payload.Total)
	}
	if len(payload.Items) != 7 {
		t.Fatalf("len(items) = %d, ожидалось 7", len(payload.Items))
	}
}

func TestProductsCategoryFilter(t *testing.T) {
	s := newTestServer(t)

	rec := s.do(t, http.MethodGet, "/api/products?category=body", nil)
	if rec.Code != http.StatusOK {
		t.Fatalf("код = %d, ожидался 200", rec.Code)
	}

	var payload productListResponse
	decodeJSON(t, rec, &payload)
	if payload.Total != 3 {
		t.Fatalf("total = %d, ожидалось 3 товара категории body", payload.Total)
	}
	for _, item := range payload.Items {
		if item.Category != "body" {
			t.Fatalf("товар %q имеет категорию %q, ожидалась body", item.ID, item.Category)
		}
	}
}

func TestProductsSearch(t *testing.T) {
	s := newTestServer(t)

	rec := s.do(t, http.MethodGet, "/api/products?q="+url.QueryEscape("фара"), nil)
	if rec.Code != http.StatusOK {
		t.Fatalf("код = %d, ожидался 200", rec.Code)
	}

	var payload productListResponse
	decodeJSON(t, rec, &payload)
	if payload.Total != 1 {
		t.Fatalf("total = %d, ожидался 1 товар по запросу «фара»", payload.Total)
	}
	if payload.Items[0].ID != "fara-2009" {
		t.Fatalf("id = %q, ожидался fara-2009", payload.Items[0].ID)
	}
}

func TestProductsSortPriceAsc(t *testing.T) {
	s := newTestServer(t)

	rec := s.do(t, http.MethodGet, "/api/products?sort=price-asc", nil)
	if rec.Code != http.StatusOK {
		t.Fatalf("код = %d, ожидался 200", rec.Code)
	}

	var payload productListResponse
	decodeJSON(t, rec, &payload)
	if payload.Total != 7 {
		t.Fatalf("total = %d, ожидалось 7", payload.Total)
	}

	minPrice := payload.Items[0].Price
	for i, item := range payload.Items {
		if item.Price < minPrice {
			minPrice = item.Price
		}
		if i > 0 && payload.Items[i-1].Price > item.Price {
			t.Fatalf("порядок цен нарушен: %d > %d", payload.Items[i-1].Price, item.Price)
		}
	}
	if payload.Items[0].Price != minPrice {
		t.Fatalf("первая цена = %d, минимальная = %d", payload.Items[0].Price, minPrice)
	}
}

func TestProductByID(t *testing.T) {
	s := newTestServer(t)

	rec := s.do(t, http.MethodGet, "/api/products/fara-2009", nil)
	if rec.Code != http.StatusOK {
		t.Fatalf("код = %d, ожидался 200 (тело: %s)", rec.Code, rec.Body.String())
	}

	var product Product
	decodeJSON(t, rec, &product)
	if product.ID != "fara-2009" || product.Price != 3200 || product.Category != "optics" {
		t.Fatalf("неверный товар: %+v", product)
	}
}

func TestProductNotFound(t *testing.T) {
	s := newTestServer(t)

	rec := s.do(t, http.MethodGet, "/api/products/no-such-product", nil)
	if rec.Code != http.StatusNotFound {
		t.Fatalf("код = %d, ожидался 404", rec.Code)
	}

	var payload errorResponse
	decodeJSON(t, rec, &payload)
	if payload.Error != "товар не найден" {
		t.Fatalf("error = %q, ожидалось \"товар не найден\"", payload.Error)
	}
}

func TestCreateOrder(t *testing.T) {
	s := newTestServer(t)

	body := map[string]any{
		"name":      "Иван Петров",
		"email":     "ivan@example.com",
		"phone":     "+7 (900) 123-45-67",
		"date":      "2026-01-15",
		"topic":     "product",
		"comment":   "Нужна фара",
		"product":   "fara-2009",
		"agreement": true,
		"extra":     "лишнее поле должно игнорироваться",
	}

	rec := s.do(t, http.MethodPost, "/api/orders", body)
	if rec.Code != http.StatusCreated {
		t.Fatalf("код = %d, ожидался 201 (тело: %s)", rec.Code, rec.Body.String())
	}

	var created orderCreatedResponse
	decodeJSON(t, rec, &created)
	if !strings.HasPrefix(created.ID, "ord_") {
		t.Fatalf("id = %q, ожидался префикс ord_", created.ID)
	}
	if created.Message != "Заявка принята" {
		t.Fatalf("message = %q, ожидалось \"Заявка принята\"", created.Message)
	}
	if _, err := time.Parse(time.RFC3339, created.CreatedAt); err != nil {
		t.Fatalf("createdAt = %q не является RFC3339: %v", created.CreatedAt, err)
	}

	if _, err := os.Stat(s.ordersPath); err != nil {
		t.Fatalf("файл заявок не создан: %v", err)
	}

	// Повторное открытие store должно увидеть ту же заявку.
	reopened, err := NewOrderStore(s.ordersPath)
	if err != nil {
		t.Fatalf("NewOrderStore() после сохранения: %v", err)
	}
	orders := reopened.List()
	if len(orders) != 1 {
		t.Fatalf("в файле %d заявок, ожидалась 1", len(orders))
	}
	if orders[0].ID != created.ID {
		t.Fatalf("id в файле = %q, в ответе = %q", orders[0].ID, created.ID)
	}
	if orders[0].Name != "Иван Петров" || orders[0].Product != "fara-2009" || !orders[0].Agreement {
		t.Fatalf("поля заявки сохранились неверно: %+v", orders[0])
	}
}

func TestCreateOrderValidation(t *testing.T) {
	s := newTestServer(t)

	body := map[string]any{
		"name":      "И",
		"email":     "плохой-email",
		"phone":     "89001234567",
		"date":      "15.01.2026",
		"topic":     "unknown",
		"comment":   strings.Repeat("а", 1001),
		"agreement": false,
	}

	rec := s.do(t, http.MethodPost, "/api/orders", body)
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("код = %d, ожидался 400 (тело: %s)", rec.Code, rec.Body.String())
	}

	var payload errorResponse
	decodeJSON(t, rec, &payload)
	if payload.Error != "проверьте поля формы" {
		t.Fatalf("error = %q, ожидалось \"проверьте поля формы\"", payload.Error)
	}
	for _, field := range []string{"email", "agreement"} {
		if _, ok := payload.Fields[field]; !ok {
			t.Fatalf("в fields нет ключа %q: %+v", field, payload.Fields)
		}
	}
}

func TestOrdersMethodNotAllowed(t *testing.T) {
	s := newTestServer(t)

	rec := s.do(t, http.MethodGet, "/api/orders", nil)
	if rec.Code != http.StatusMethodNotAllowed {
		t.Fatalf("код = %d, ожидался 405", rec.Code)
	}
	if allow := rec.Header().Get("Allow"); !strings.Contains(allow, http.MethodPost) {
		t.Fatalf("Allow = %q, ожидался POST", allow)
	}
}

func TestProductsBadSort(t *testing.T) {
	s := newTestServer(t)

	rec := s.do(t, http.MethodGet, "/api/products?sort=popular", nil)
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("код = %d, ожидался 400", rec.Code)
	}

	var payload errorResponse
	decodeJSON(t, rec, &payload)
	if !strings.Contains(payload.Error, "сортировка") {
		t.Fatalf("error = %q, ожидалось упоминание сортировки", payload.Error)
	}
}

func TestProductsBadPrice(t *testing.T) {
	s := newTestServer(t)

	rec := s.do(t, http.MethodGet, "/api/products?minPrice=abc", nil)
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("код = %d, ожидался 400", rec.Code)
	}
}

func TestCORSPreflight(t *testing.T) {
	s := newTestServer(t)

	rec := s.do(t, http.MethodOptions, "/api/products", nil)
	if rec.Code != http.StatusNoContent {
		t.Fatalf("код = %d, ожидался 204", rec.Code)
	}
	if got := rec.Header().Get("Access-Control-Allow-Origin"); got != "*" {
		t.Fatalf("Access-Control-Allow-Origin = %q, ожидался *", got)
	}
}

// SPA: прямой заход на клиентский маршрут должен отдавать index.html,
// а несуществующие файлы и /api/... — по-прежнему 404.
func TestSPAFallback(t *testing.T) {
	s := newTestServer(t)

	root := filepath.Dir(filepath.Dir(s.ordersPath))
	indexPath := filepath.Join(root, "index.html")
	if err := os.WriteFile(indexPath, []byte("<!doctype html><title>spa</title>"), 0o644); err != nil {
		t.Fatalf("не удалось создать index.html: %v", err)
	}

	for _, target := range []string{"/catalog", "/product", "/account", "/history"} {
		rec := s.do(t, http.MethodGet, target, nil)
		if rec.Code != http.StatusOK {
			t.Fatalf("%s: код = %d, ожидался 200", target, rec.Code)
		}
		if !strings.Contains(rec.Body.String(), "spa") {
			t.Fatalf("%s: в ответе нет index.html (тело: %q)", target, rec.Body.String())
		}
	}

	for _, target := range []string{"/missing.js", "/api/unknown"} {
		rec := s.do(t, http.MethodGet, target, nil)
		if rec.Code != http.StatusNotFound {
			t.Fatalf("%s: код = %d, ожидался 404", target, rec.Code)
		}
	}
}
