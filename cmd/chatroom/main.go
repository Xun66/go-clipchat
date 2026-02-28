package main

import (
	"log"

	"go-chatroom/internal/server"
)

func main() {
	if err := server.Run(); err != nil {
		log.Fatal(err)
	}
}
