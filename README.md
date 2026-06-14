# hono-bun-ecs

A small POC for running Bun and Hono as a containerized API on AWS ECS/Fargate.

This repo is meant to pair with `hono-serverless`:

- `hono-serverless`: Hono on AWS Lambda with API Gateway HTTP API
- `hono-bun-ecs`: Bun + Hono on ECS/Fargate

The goal is to compare the same style of Hono backend across two AWS deployment models and collect practical notes on latency, cost, operations, and developer experience.

## Architecture

```txt
Client
  -> Application Load Balancer
  -> ECS/Fargate task
  -> Bun runtime
  -> Hono app
  -> CloudWatch Logs
```

## Routes

```txt
GET /health   health check
GET /profile  public profile payload
GET /doc      OpenAPI JSON
GET /scalar   Scalar API reference
```

## Local Development

```sh
bun install
cp .env.example .env
bun run dev
```

Then open:

```txt
http://localhost:3000/health
http://localhost:3000/profile
http://localhost:3000/scalar
```

## Container Check

```sh
bun run docker:build
bun run docker:run
```

## Checks

```sh
bun run typecheck
bun test
bun run client
bun run synth
```

## Deploy

The CDK stack creates:

```txt
Application Load Balancer
  -> ECS/Fargate service
  -> Bun ARM64 container
  -> Hono app
  -> CloudWatch Logs
```

The task and Docker image asset are both pinned to Linux ARM64 so local Apple Silicon builds match the Fargate runtime.

```sh
AWS_PROFILE=your-aws-profile bun run deploy
```

CDK prints a `ServiceUrl` output. Test it with:

```sh
curl <ServiceUrl>/health
curl <ServiceUrl>/profile
curl <ServiceUrl>/doc
```

Open the API docs:

```txt
<ServiceUrl>/scalar
```

## Cleanup

Destroy the demo stack after testing:

```sh
AWS_PROFILE=your-aws-profile bun run destroy
```
