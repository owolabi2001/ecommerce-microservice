# E-Commerce Microservices

A microservices-based e-commerce backend built with **Node.js / Express**, **MongoDB**, **RabbitMQ**, and **Docker**.

---

## Architecture

```
Customer
  │
  │  POST /customers/order  (REST)
  ▼
Customer Service  ──→  Order Service  ──→  Payment Service
                           │                    │
                           │ save order          │ publish to RabbitMQ
                           ▼                    ▼
                        MongoDB          Transaction Queue
                                               │
                                               │ consume
                                               ▼
                                           Worker → MongoDB
```

---

## Services

| Service          | Port | Responsibility                                  |
|------------------|------|-------------------------------------------------|
| customer-service | 3001 | Customer data, initiates orders                 |
| product-service  | 3002 | Product catalog                                 |
| order-service    | 3003 | Order creation, forwards to payment service     |
| payment-service  | 3004 | Queues transaction via RabbitMQ; worker saves it |

---

## Quick Start

### Prerequisites
- Docker & Docker Compose

### Run everything

```bash
docker-compose up --build
```

RabbitMQ Management UI: http://localhost:15672 (guest / guest)

---

## API Endpoints

### Customer Service (port 3001)

| Method | Endpoint             | Description               |
|--------|----------------------|---------------------------|
| GET    | /health              | Health check              |
| GET    | /customers           | List all customers        |
| GET    | /customers/:id       | Get customer by ID        |
| POST   | /customers/order     | Place an order            |

**Place an order:**
```json
POST /customers/order
{
  "customerId": "<mongo-id>",
  "productId": "<mongo-id>",
  "amount": 149.99
}
```

**Response:**
```json
{
  "success": true,
  "message": "Order placed successfully",
  "data": {
    "customerId": "...",
    "orderId": "...",
    "productId": "...",
    "orderStatus": "pending"
  }
}
```

### Product Service (port 3002)

| Method | Endpoint         | Description            |
|--------|------------------|------------------------|
| GET    | /health          | Health check           |
| GET    | /products        | List all products      |
| GET    | /products/:id    | Get product by ID      |

### Order Service (port 3003)

| Method | Endpoint       | Description            |
|--------|----------------|------------------------|
| GET    | /health        | Health check           |
| POST   | /orders        | Create order (internal)|
| GET    | /orders        | List all orders        |
| GET    | /orders/:id    | Get order by ID        |

### Payment Service (port 3004)

| Method | Endpoint       | Description                           |
|--------|----------------|---------------------------------------|
| GET    | /health        | Health check                          |
| POST   | /payments      | Accept payment, publish to RabbitMQ   |

---

## Seeding

Seed data is automatically applied on service startup when the database is empty:

- **customer-service**: Seeds 2 customers (Owolabi Johnson, Adekunle Willaims)
- **product-service**: Seeds 5 products (headphones, keyboard, shoes, etc.)

To retrieve seeded IDs use:
```bash
GET http://localhost:3001/customers
GET http://localhost:3002/products
```

---

## Running Tests

Run tests for each service individually:

```bash
cd customer-service && npm install && npm test
cd product-service  && npm install && npm test
cd order-service    && npm install && npm test
cd payment-service  && npm install && npm test
```

---

## Environment Variables

Each service reads these from Docker Compose (or a `.env` file locally):

| Variable            | Description                        |
|---------------------|------------------------------------|
| PORT                | HTTP port for the service          |
| MONGO_URI           | MongoDB connection string          |
| ORDER_SERVICE_URL   | Used by customer-service           |
| PAYMENT_SERVICE_URL | Used by order-service              |
| RABBITMQ_URL        | Used by payment-service            |
