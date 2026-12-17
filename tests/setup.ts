process.env.NODE_ENV = "test";
process.env.DATABASE_URL ??= "postgres://postgres:postgres@localhost:5432/postgres";
process.env.JWT_SECRET ??= "chave-de-teste-com-mais-de-32-caracteres-ok";
process.env.LOG_LEVEL ??= "silent";