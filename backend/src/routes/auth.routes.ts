import { Router } from 'express';
import {
  loginHandler,
  logoutHandler,
  meHandler,
  registerCompanyHandler,
} from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { loginSchema, registerCompanySchema } from '../validators/schemas';

const router = Router();

router.post(
  '/register-company',
  validate({ body: registerCompanySchema }),
  registerCompanyHandler
);
router.post('/login', validate({ body: loginSchema }), loginHandler);
router.post('/logout', authenticate, logoutHandler);
router.get('/me', authenticate, meHandler);

export default router;
