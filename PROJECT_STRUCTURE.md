# 프로젝트 구조

```
shopping-mall/
├── src/
│   ├── auth/                      # 인증 모듈
│   │   ├── dto/
│   │   │   └── login.dto.ts
│   │   ├── auth.controller.ts     # 회원가입/로그인 API
│   │   ├── auth.service.ts        # 인증 로직
│   │   ├── auth.module.ts
│   │   ├── jwt.strategy.ts        # JWT 전략
│   │   ├── local.strategy.ts      # Local 전략
│   │   ├── jwt-auth.guard.ts      # JWT Guard
│   │   ├── local-auth.guard.ts    # Local Guard
│   │   └── current-user.decorator.ts  # @CurrentUser() 데코레이터
│   │
│   ├── users/                     # 사용자 모듈
│   │   ├── dto/
│   │   │   └── create-user.dto.ts
│   │   ├── users.controller.ts    # 사용자 CRUD API
│   │   ├── users.service.ts
│   │   └── users.module.ts
│   │
│   ├── categories/                # 카테고리 모듈
│   │   ├── dto/
│   │   │   └── create-category.dto.ts
│   │   ├── categories.controller.ts
│   │   ├── categories.service.ts
│   │   └── categories.module.ts
│   │
│   ├── products/                  # 상품 모듈
│   │   ├── dto/
│   │   │   ├── create-product.dto.ts
│   │   │   └── update-product.dto.ts
│   │   ├── products.controller.ts # 상품 CRUD API
│   │   ├── products.service.ts
│   │   └── products.module.ts
│   │
│   ├── cart/                      # 장바구니 모듈
│   │   ├── dto/
│   │   │   └── add-to-cart.dto.ts
│   │   ├── cart.controller.ts     # 장바구니 API (인증 필요)
│   │   ├── cart.service.ts
│   │   └── cart.module.ts
│   │
│   ├── orders/                    # 주문 모듈
│   │   ├── dto/
│   │   │   └── create-order.dto.ts
│   │   ├── orders.controller.ts   # 주문 API (인증 필요)
│   │   ├── orders.service.ts
│   │   └── orders.module.ts
│   │
│   ├── entities/                  # TypeORM 엔티티
│   │   ├── user.entity.ts         # 사용자
│   │   ├── category.entity.ts     # 카테고리
│   │   ├── product.entity.ts      # 상품
│   │   ├── cart.entity.ts         # 장바구니
│   │   ├── order.entity.ts        # 주문
│   │   └── order-item.entity.ts   # 주문 항목
│   │
│   ├── app.module.ts              # 메인 앱 모듈
│   ├── app.controller.ts
│   ├── app.service.ts
│   └── main.ts                    # 진입점
│
├── test/
│   ├── app.e2e-spec.ts            # E2E 테스트 (전체 플로우)
│   └── jest-e2e.json
│
├── .gitignore
├── nest-cli.json
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── tsconfig.build.json
├── README.md
└── PROJECT_STRUCTURE.md           # 이 파일
```

## 데이터베이스 스키마

### User (사용자)
- id (PK)
- email (unique)
- password (hashed)
- name
- phone
- address
- createdAt
- updatedAt

### Category (카테고리)
- id (PK)
- name (unique)
- description
- createdAt
- updatedAt

### Product (상품)
- id (PK)
- name
- description
- price
- stock
- imageUrl
- categoryId (FK → Category)
- createdAt
- updatedAt

### Cart (장바구니)
- id (PK)
- userId (FK → User)
- productId (FK → Product)
- quantity
- createdAt
- updatedAt

### Order (주문)
- id (PK)
- userId (FK → User)
- totalAmount
- status (pending, paid, shipped, delivered, cancelled)
- shippingAddress
- createdAt
- updatedAt

### OrderItem (주문 항목)
- id (PK)
- orderId (FK → Order)
- productId (FK → Product)
- quantity
- price (구매 당시 가격)
- createdAt
- updatedAt

## 모듈 간 관계

```
AuthModule
  ├─ uses → UsersModule (사용자 조회)
  └─ provides → JWT Strategy, Guards

UsersModule
  └─ uses → User Entity

CategoriesModule
  └─ uses → Category Entity

ProductsModule
  └─ uses → Product, Category Entity

CartModule
  ├─ uses → Cart, Product Entity
  └─ requires → JWT Auth

OrdersModule
  ├─ uses → Order, OrderItem, Cart, Product Entity
  └─ requires → JWT Auth
```

## API 엔드포인트 요약

### Public (인증 불필요)
- POST /auth/register - 회원가입
- POST /auth/login - 로그인
- GET /categories - 카테고리 목록
- GET /categories/:id - 카테고리 상세
- POST /categories - 카테고리 생성
- PUT /categories/:id - 카테고리 수정
- DELETE /categories/:id - 카테고리 삭제
- GET /products - 상품 목록
- GET /products/:id - 상품 상세
- POST /products - 상품 생성
- PUT /products/:id - 상품 수정
- DELETE /products/:id - 상품 삭제

### Protected (JWT 인증 필요)
- GET /users - 전체 사용자 조회
- GET /users/me - 내 프로필
- GET /users/:id - 사용자 조회
- PUT /users/:id - 사용자 수정
- DELETE /users/:id - 사용자 삭제
- GET /cart - 내 장바구니
- POST /cart - 장바구니 추가
- PUT /cart/:id - 장바구니 수량 변경
- DELETE /cart/:id - 장바구니 항목 삭제
- DELETE /cart - 장바구니 비우기
- GET /orders - 전체 주문 조회
- GET /orders/my-orders - 내 주문 목록
- GET /orders/:id - 주문 상세
- POST /orders/from-cart - 장바구니로 주문 생성
- POST /orders - 직접 주문 생성
- PUT /orders/:id/status - 주문 상태 변경
- PUT /orders/:id/cancel - 주문 취소

## 주요 기능 플로우

### 1. 회원가입 및 로그인
1. POST /auth/register → User 생성, JWT 발급
2. POST /auth/login → 자격증명 검증, JWT 발급
3. 이후 요청 시 Header에 `Authorization: Bearer <token>` 포함

### 2. 상품 구매 플로우
1. GET /categories → 카테고리 조회
2. GET /products?categoryId=1 → 카테고리별 상품 조회
3. POST /cart → 장바구니에 상품 추가 (인증 필요)
4. GET /cart → 장바구니 확인 (인증 필요)
5. POST /orders/from-cart → 주문 생성 (인증 필요)
   - 장바구니 항목으로 주문 생성
   - 재고 차감
   - 장바구니 비우기
6. GET /orders/my-orders → 내 주문 확인 (인증 필요)

### 3. 주문 관리
1. GET /orders/:id → 주문 상세 조회
2. PUT /orders/:id/status → 주문 상태 변경 (pending → paid → shipped → delivered)
3. PUT /orders/:id/cancel → 주문 취소
   - 취소 시 재고 복구
   - shipped, delivered 상태에서는 취소 불가

## 개발 시 참고사항

### Validation
- 모든 DTO에 class-validator 사용
- main.ts에 전역 ValidationPipe 설정

### Authentication
- JWT 기반 인증
- Guards를 통한 엔드포인트 보호
- @CurrentUser() 데코레이터로 현재 사용자 정보 접근

### Database
- TypeORM + Better-SQLite3
- synchronize: true (개발 환경, 프로덕션에서는 false)
- 엔티티 간 관계 설정 (OneToMany, ManyToOne)

### Error Handling
- NestJS 기본 Exception Filter 사용
- NotFoundException, BadRequestException 등 활용

### Testing
- E2E 테스트로 전체 API 플로우 검증
- beforeAll에서 앱 초기화
- 순차적 테스트 실행 (회원가입 → 로그인 → 상품 생성 → 장바구니 → 주문)