/** Settings. Defaults match the Deployment Guide; override them with environment variables. */
export const env = {
  baseUrl: process.env.BASE_URL ?? 'http://localhost:8080',
  admin: {
    username: process.env.ADMIN_USERNAME ?? 'admin',
    password: process.env.ADMIN_PASSWORD ?? 'Admin@123',
  },
  client: {
    username: process.env.CLIENT_USERNAME ?? 'user',
    password: process.env.CLIENT_PASSWORD ?? 'User@123',
  },
};
