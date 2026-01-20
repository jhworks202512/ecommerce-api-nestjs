# Shopping Mall API

NestJS + TypeScript + SQLite로 구현한 간단한 쇼핑몰 백엔드 API 프로젝트입니다.

## 기술 스택

- **NestJS** - Node.js 프레임워크
- **TypeScript** - 타입 안전성
- **TypeORM** - ORM
- **Better-SQLite3** - 데이터베이스
- **JWT** - 인증
- **Passport** - 인증 전략
- **bcrypt** - 비밀번호 암호화

## 주요 기능

- ✅ 회원가입 / 로그인 (JWT 인증)
- ✅ 상품 관리 (CRUD)
- ✅ 카테고리 관리 (CRUD)
- ✅ 장바구니
- ✅ 주문 관리
- ✅ 사용자 프로필 관리

## 설치 방법

```bash
# 의존성 설치
pnpm install
```

### Windows 사용자 - better-sqlite3 빌드 필요

Windows에서 better-sqlite3를 사용하려면 네이티브 모듈 빌드가 필요합니다.

**방법 1: 빌드 도구 설치 (권장)**
```bash
# 1. Python 3 설치 (https://www.python.org/downloads/)
# 2. Visual Studio Build Tools 설치
# https://visualstudio.microsoft.com/downloads/ 
# (Build Tools for Visual Studio 2022 선택)

# 3. better-sqlite3 빌드
pnpm rebuild better-sqlite3
```

**방법 2: 미리 빌드된 바이너리 사용**
```bash
# sql.js로 대체 (빌드 불필요, 성능은 약간 낮음)
pnpm remove better-sqlite3
pnpm add sql.js
# app.module.ts에서 type: 'sqljs'로 변경 필요
```

**빌드 없이 테스트하기**
- Postman, Thunder Client, curl 등으로 수동 테스트 가능
- 빌드 완료 후 `pnpm test:e2e`로 자동 테스트 실행

## 실행 방법

```bash
# 개발 모드
pnpm run start:dev

# 프로덕션 빌드
pnpm run build

# 프로덕션 실행
pnpm run start:prod
```

서버가 `http://localhost:3000`에서 실행됩니다.

## API 엔드포인트

### 인증 (Auth)
- `POST /auth/register` - 회원가입
- `POST /auth/login` - 로그인

### 사용자 (Users) - 🔒 인증 필요
- `GET /users` - 전체 사용자 조회
- `GET /users/me` - 내 프로필 조회
- `GET /users/:id` - 특정 사용자 조회
- `PUT /users/:id` - 사용자 정보 수정
- `DELETE /users/:id` - 사용자 삭제

### 카테고리 (Categories)
- `GET /categories` - 전체 카테고리 조회
- `GET /categories/:id` - 특정 카테고리 조회
- `POST /categories` - 카테고리 생성
- `PUT /categories/:id` - 카테고리 수정
- `DELETE /categories/:id` - 카테고리 삭제

### 상품 (Products)
- `GET /products` - 전체 상품 조회
- `GET /products?categoryId=1` - 카테고리별 상품 조회
- `GET /products/:id` - 특정 상품 조회
- `POST /products` - 상품 생성
- `PUT /products/:id` - 상품 수정
- `DELETE /products/:id` - 상품 삭제

### 장바구니 (Cart) - 🔒 인증 필요
- `GET /cart` - 내 장바구니 조회
- `POST /cart` - 장바구니에 상품 추가
- `PUT /cart/:id` - 장바구니 상품 수량 변경
- `DELETE /cart/:id` - 장바구니에서 상품 제거
- `DELETE /cart` - 장바구니 비우기

### 주문 (Orders) - 🔒 인증 필요
- `GET /orders` - 전체 주문 조회
- `GET /orders/my-orders` - 내 주문 목록 조회
- `GET /orders/:id` - 특정 주문 조회
- `POST /orders/from-cart` - 장바구니로 주문 생성
- `POST /orders` - 직접 주문 생성
- `PUT /orders/:id/status` - 주문 상태 변경
- `PUT /orders/:id/cancel` - 주문 취소

## 테스트

```bash
# e2e 테스트 (better-sqlite3 빌드 필요)
pnpm test:e2e

# 단위 테스트
pnpm test
```

**참고:** 
- e2e 테스트는 better-sqlite3 빌드가 완료된 후 실행 가능합니다
- Windows에서는 위의 "Windows 사용자 - better-sqlite3 빌드 필요" 섹션 참조

## 수동 테스트 방법

서버를 실행한 후 Postman, Thunder Client, 또는 curl로 테스트할 수 있습니다.

### 1. 회원가입
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

### 2. 로그인
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

응답에서 `access_token`을 받아서 이후 요청의 헤더에 포함합니다:
```
Authorization: Bearer <access_token>
```

### 3. 카테고리 생성
```bash
curl -X POST http://localhost:3000/categories \
  -H "Content-Type: application/json" \
  -d '{
    "name": "전자제품",
    "description": "전자기기 및 액세서리"
  }'
```

### 4. 상품 생성
```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "iPhone 15",
    "description": "최신 아이폰",
    "price": 1200000,
    "stock": 50,
    "categoryId": 1
  }'
```

### 5. 장바구니에 추가 (인증 필요)
```bash
curl -X POST http://localhost:3000/cart \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <access_token>" \
  -d '{
    "productId": 1,
    "quantity": 2
  }'
```

### 6. 주문 생성 (인증 필요)
```bash
curl -X POST http://localhost:3000/orders/from-cart \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <access_token>" \
  -d '{
    "shippingAddress": "서울시 강남구"
  }'
```

## 데이터베이스

프로젝트 실행 시 `shopping-mall.db` 파일이 자동으로 생성됩니다.

### 엔티티 구조

- **User** - 사용자 (email, password, name, phone, address)
- **Category** - 카테고리 (name, description)
- **Product** - 상품 (name, description, price, stock, categoryId)
- **Cart** - 장바구니 (userId, productId, quantity)
- **Order** - 주문 (userId, totalAmount, status, shippingAddress)
- **OrderItem** - 주문 항목 (orderId, productId, quantity, price)

## 환경 변수

필요시 `.env` 파일을 생성하여 설정할 수 있습니다:

```env
JWT_SECRET=your-secret-key-here
PORT=3000
```

## 문제 해결

### better-sqlite3 빌드 에러
```
Error: Could not locate the bindings file
```
이 에러가 발생하면:
1. Python 3.x가 설치되어 있는지 확인
2. Visual Studio Build Tools가 설치되어 있는지 확인
3. `pnpm rebuild better-sqlite3` 실행

### 빌드 도구 없이 사용하고 싶은 경우
- sql.js 사용 (JavaScript로 구현된 SQLite, 빌드 불필요)
- 또는 PostgreSQL, MySQL 등 다른 DB로 변경 가능

## Git

```bash
# Git 초기화는 완료됨
git add .
git commit -m "Initial commit"
```

## 라이센스

MIT