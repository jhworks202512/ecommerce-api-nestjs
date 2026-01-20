import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('Shopping Mall API (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let userId: number;
  let categoryId: number;
  let productId: number;
  let cartItemId: number;
  let orderId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Auth', () => {
    it('should register a new user', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test@example.com',
          password: 'password123',
          name: 'Test User',
          phone: '010-1234-5678',
          address: 'Seoul, Korea',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('access_token');
          expect(res.body).toHaveProperty('user');
          expect(res.body.user.email).toBe('test@example.com');
          accessToken = res.body.access_token;
          userId = res.body.user.id;
        });
    });

    it('should not register duplicate email', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test@example.com',
          password: 'password123',
          name: 'Duplicate User',
        })
        .expect(401);
    });

    it('should login with correct credentials', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('access_token');
          expect(res.body.user.email).toBe('test@example.com');
        });
    });

    it('should not login with incorrect password', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword',
        })
        .expect(401);
    });
  });

  describe('Categories', () => {
    it('should create a category', () => {
      return request(app.getHttpServer())
        .post('/categories')
        .send({
          name: 'Electronics',
          description: 'Electronic devices and accessories',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.name).toBe('Electronics');
          categoryId = res.body.id;
        });
    });

    it('should get all categories', () => {
      return request(app.getHttpServer())
        .get('/categories')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
        });
    });

    it('should get category by id', () => {
      return request(app.getHttpServer())
        .get(`/categories/${categoryId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(categoryId);
          expect(res.body.name).toBe('Electronics');
        });
    });

    it('should update category', () => {
      return request(app.getHttpServer())
        .put(`/categories/${categoryId}`)
        .send({
          description: 'Updated description',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.description).toBe('Updated description');
        });
    });
  });

  describe('Products', () => {
    it('should create a product', () => {
      return request(app.getHttpServer())
        .post('/products')
        .send({
          name: 'iPhone 15',
          description: 'Latest iPhone model',
          price: 1200000,
          stock: 50,
          categoryId: categoryId,
          imageUrl: 'https://example.com/iphone.jpg',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.name).toBe('iPhone 15');
          expect(Number(res.body.price)).toBe(1200000);
          productId = res.body.id;
        });
    });

    it('should get all products', () => {
      return request(app.getHttpServer())
        .get('/products')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
        });
    });

    it('should get products by category', () => {
      return request(app.getHttpServer())
        .get(`/products?categoryId=${categoryId}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body[0].categoryId).toBe(categoryId);
        });
    });

    it('should get product by id', () => {
      return request(app.getHttpServer())
        .get(`/products/${productId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(productId);
          expect(res.body.name).toBe('iPhone 15');
          expect(res.body.category).toBeDefined();
        });
    });

    it('should update product', () => {
      return request(app.getHttpServer())
        .put(`/products/${productId}`)
        .send({
          price: 1150000,
          stock: 45,
        })
        .expect(200)
        .expect((res) => {
          expect(Number(res.body.price)).toBe(1150000);
          expect(res.body.stock).toBe(45);
        });
    });
  });

  describe('Users', () => {
    it('should get current user profile', () => {
      return request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.email).toBe('test@example.com');
          expect(res.body.name).toBe('Test User');
        });
    });

    it('should not get profile without auth', () => {
      return request(app.getHttpServer())
        .get('/users/me')
        .expect(401);
    });

    it('should get all users', () => {
      return request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });

    it('should update user profile', () => {
      return request(app.getHttpServer())
        .put(`/users/${userId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          phone: '010-9999-8888',
          address: 'Busan, Korea',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.phone).toBe('010-9999-8888');
          expect(res.body.address).toBe('Busan, Korea');
        });
    });
  });

  describe('Cart', () => {
    it('should add product to cart', () => {
      return request(app.getHttpServer())
        .post('/cart')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          productId: productId,
          quantity: 2,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.productId).toBe(productId);
          expect(res.body.quantity).toBe(2);
          cartItemId = res.body.id;
        });
    });

    it('should not add to cart without auth', () => {
      return request(app.getHttpServer())
        .post('/cart')
        .send({
          productId: productId,
          quantity: 1,
        })
        .expect(401);
    });

    it('should get cart items', () => {
      return request(app.getHttpServer())
        .get('/cart')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
          expect(res.body[0].product).toBeDefined();
        });
    });

    it('should update cart item quantity', () => {
      return request(app.getHttpServer())
        .put(`/cart/${cartItemId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          quantity: 3,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.quantity).toBe(3);
        });
    });

    it('should not add more than available stock', () => {
      return request(app.getHttpServer())
        .put(`/cart/${cartItemId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          quantity: 1000,
        })
        .expect(400);
    });
  });

  describe('Orders', () => {
    it('should create order from cart', () => {
      return request(app.getHttpServer())
        .post('/orders/from-cart')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          shippingAddress: 'Seoul, Korea',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.userId).toBe(userId);
          expect(res.body.items).toBeDefined();
          expect(res.body.items.length).toBeGreaterThan(0);
          expect(res.body.status).toBe('pending');
          orderId = res.body.id;
        });
    });

    it('should have empty cart after order', () => {
      return request(app.getHttpServer())
        .get('/cart')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.length).toBe(0);
        });
    });

    it('should get user orders', () => {
      return request(app.getHttpServer())
        .get('/orders/my-orders')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
        });
    });

    it('should get order by id', () => {
      return request(app.getHttpServer())
        .get(`/orders/${orderId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(orderId);
          expect(res.body.items).toBeDefined();
        });
    });

    it('should update order status', () => {
      return request(app.getHttpServer())
        .put(`/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          status: 'paid',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.status).toBe('paid');
        });
    });

    it('should create another order for cancel test', async () => {
      // Add product to cart again
      await request(app.getHttpServer())
        .post('/cart')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          productId: productId,
          quantity: 1,
        });

      // Create order
      const response = await request(app.getHttpServer())
        .post('/orders/from-cart')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          shippingAddress: 'Seoul, Korea',
        })
        .expect(201);

      const newOrderId = response.body.id;

      // Cancel order
      return request(app.getHttpServer())
        .put(`/orders/${newOrderId}/cancel`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.status).toBe('cancelled');
        });
    });

    it('should not create order with empty cart', () => {
      return request(app.getHttpServer())
        .post('/orders/from-cart')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          shippingAddress: 'Seoul, Korea',
        })
        .expect(400);
    });

    it('should create direct order with items', () => {
      return request(app.getHttpServer())
        .post('/orders')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          shippingAddress: 'Incheon, Korea',
          items: [
            {
              productId: productId,
              quantity: 1,
              price: 1150000,
            },
          ],
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.items.length).toBe(1);
          expect(res.body.shippingAddress).toBe('Incheon, Korea');
        });
    });
  });

  describe('Cleanup', () => {
    it('should remove cart item', async () => {
      // Add item first
      const response = await request(app.getHttpServer())
        .post('/cart')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          productId: productId,
          quantity: 1,
        });

      const itemId = response.body.id;

      return request(app.getHttpServer())
        .delete(`/cart/${itemId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
    });

    it('should delete product', () => {
      return request(app.getHttpServer())
        .delete(`/products/${productId}`)
        .expect(200);
    });

    it('should delete category', () => {
      return request(app.getHttpServer())
        .delete(`/categories/${categoryId}`)
        .expect(200);
    });

    it('should delete user', () => {
      return request(app.getHttpServer())
        .delete(`/users/${userId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
    });
  });
});