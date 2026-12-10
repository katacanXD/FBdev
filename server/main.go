package main

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"
)

func main() {
	addr := flag.String("addr", ":8080", "адрес и порт сервера, например :8080")
	dir := flag.String("dir", "../dist", "каталог с собранной статикой сайта")
	ordersPath := flag.String("orders", "", "файл заявок (по умолчанию <dir>/data/orders.json)")
	flag.Parse()

	logger := slog.New(slog.NewTextHandler(os.Stdout, &slog.HandlerOptions{Level: slog.LevelInfo}))

	if err := run(*addr, *dir, *ordersPath, logger); err != nil {
		logger.Error("сервер завершил работу с ошибкой", "error", err)
		os.Exit(1)
	}
}

// run поднимает HTTP-сервер и ждёт сигнала остановки.
func run(addr, staticDir, ordersPath string, logger *slog.Logger) error {
	catalog, err := loadProducts()
	if err != nil {
		return fmt.Errorf("загрузка каталога товаров: %w", err)
	}

	if ordersPath == "" {
		ordersPath = defaultOrdersPath(staticDir)
	}
	orders, err := NewOrderStore(ordersPath)
	if err != nil {
		return fmt.Errorf("хранилище заявок: %w", err)
	}

	server := &http.Server{
		Addr:              addr,
		Handler:           newHandler(catalog, orders, staticDir, logger),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      15 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	serveErr := make(chan error, 1)
	go func() {
		serveErr <- server.ListenAndServe()
	}()

	logger.Info("сервер запущен",
		"адрес", publicURL(addr),
		"статика", staticDir,
		"заявки", ordersPath,
	)

	select {
	case err := <-serveErr:
		if errors.Is(err, http.ErrServerClosed) {
			return nil
		}
		return fmt.Errorf("HTTP-сервер: %w", err)
	case <-ctx.Done():
		logger.Info("получен сигнал остановки, завершаем работу")

		shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		if err := server.Shutdown(shutdownCtx); err != nil {
			return fmt.Errorf("остановка HTTP-сервера: %w", err)
		}
		if err := <-serveErr; err != nil && !errors.Is(err, http.ErrServerClosed) {
			return fmt.Errorf("HTTP-сервер: %w", err)
		}

		logger.Info("сервер остановлен")
		return nil
	}
}

// publicURL превращает ":8080" в удобную для лога ссылку.
func publicURL(addr string) string {
	if strings.HasPrefix(addr, ":") {
		return "http://localhost" + addr
	}
	return "http://" + addr
}
