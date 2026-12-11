import { Router } from 'express';
import {
  createExpenseHandler,
  deleteExpenseHandler,
  getExpenseHandler,
  listExpensesHandler,
  submitExpenseHandler,
  updateExpenseHandler,
} from '../controllers/expense.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createExpenseSchema, updateExpenseSchema } from '../validators/schemas';

const router = Router();

router.use(authenticate);

router.get('/', listExpensesHandler);
router.post('/', validate({ body: createExpenseSchema }), createExpenseHandler);
router.get('/:id', getExpenseHandler);
router.put('/:id', validate({ body: updateExpenseSchema }), updateExpenseHandler);
router.delete('/:id', deleteExpenseHandler);
router.post('/:id/submit', submitExpenseHandler);

export default router;
