FROM node:22-alpine AS webui-build

WORKDIR /app/webui

COPY webui/package.json ./
RUN npm install

COPY webui/ ./
RUN npm run build

FROM golang:1.24.4-alpine AS build

RUN apk add --no-cache ca-certificates git tzdata

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . ./
COPY --from=webui-build /app/webui/dist ./webui/dist

RUN CGO_ENABLED=0 GOOS=linux go build \
    -trimpath \
    -ldflags="-s -w" \
    -o go-clipchat-server ./cmd/chatroom

FROM alpine:3.21

WORKDIR /app

COPY --from=build /app/go-clipchat-server ./
COPY --from=build /usr/share/zoneinfo /usr/share/zoneinfo

EXPOSE 8080

CMD ["/app/go-clipchat-server"]
