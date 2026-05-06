import request from 'supertest';
import bcrypt from 'bcrypt';
import app from '../../app';
import { buildUser, createUser } from '../factories/user.factory';
import { resetDatabase, closeDatabase } from '../helpers/db';

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe('POST /signup', () => {
  test('crea un usuario y retorna credenciales JWT válidas', async () => {
    const response = await request(app)
      .post('/signup')
      .send(buildUser())
      .expect(201)
      .expect('Content-Type', /application\/json/);

    expect(response.body).toMatchObject({
      user: expect.any(Object),
      access_token: expect.any(String),
      token_type: 'Bearer',
    });

    expect(response.body.access_token.split('.')).toHaveLength(3);

    expect(response.body.user).toMatchObject({
      id: expect.any(Number),
      username: expect.any(String),
      email: expect.any(String),
    });

    expect(response.body.user).not.toHaveProperty('password');
  });

  test('error por intentar crear un usuario con un email que ya existe', async () => {
    const user = await createUser();
    const response = await request(app)
      .post('/signup')
      .send({
        username: user.username,
        email: user.email,
        password: user.password,
      })
      .expect(400);

    expect(response.text.toLowerCase()).toMatch(/email already exists/);
    expect(response.text.length).toBeGreaterThan(0);
  });

  test('error por intentar crear un usuario con email invalido', async () => {
    const response = await request(app)
      .post('/signup')
      .send(buildUser({ email: 'emailinvalido' }))
      .expect(400);

    expect(response.text.toLowerCase()).toMatch(/email format/);
  });
});

describe('POST /login', () => {
  test('se loguea exitosamente', async () => {
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash('Password1$', saltRounds);
    const user = await createUser({ password: hashedPassword });

    const response = await request(app)
      .post('/login')
      .send({
        email: user.email,
        password: 'Password1$',
      })
      .expect(200)
      .expect('Content-Type', /application\/json/);

    expect(response.body).toMatchObject({
      user: {
        id: expect.any(Number),
        username: expect.any(String),
        email: expect.any(String),
      },
      access_token: expect.any(String),
      token_type: 'Bearer',
    });

    expect(response.body.user).not.toHaveProperty('password');
    expect(response.body.access_token.split('.')).toHaveLength(3);
  });

  test('error por no proporcionar un email correcto', async () => {
    const response = await request(app)
      .post('/login')
      .send({
        email: 'emailquenoexiste',
        password: 'nada que ver',
      })
      .expect(400)
      .expect('Content-Type', /text\/plain/);

    expect(response.text.toLowerCase()).toMatch(/incorrect email or password/);
  });

  test('error por no proporcionar un email', async () => {
    const response = await request(app)
      .post('/login')
      .send({
        password: 'nada que ver',
      })
      .expect(400)
      .expect('Content-Type', /text\/plain/);
    
    // entra al catch haciendo findOne con undefined y bcrypt.compare con undefined
    expect(response.text.toLowerCase()).toMatch(/could not sign in/);
  });

  test('error por no proporcionar una password correcta', async () => {
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash('Password1$', saltRounds);
    const user = await createUser({ password: hashedPassword });

    const response = await request(app)
      .post('/login')
      .send({
        email: user.email,
        password: 'Password2$',
      })
      .expect(400)
      .expect('Content-Type', /text\/plain/);

    expect(response.text.toLowerCase()).toMatch(/incorrect email or password/);
  });

  test('error por no proporcionar una password', async () => {
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash('Password1$', saltRounds);
    const user = await createUser({ password: hashedPassword });

    const response = await request(app)
      .post('/login')
      .send({
        email: user.email,
      })
      .expect(400)
      .expect('Content-Type', /text\/plain/);

    expect(response.text.toLowerCase()).toMatch(/incorrect email or password/);
  });
});
