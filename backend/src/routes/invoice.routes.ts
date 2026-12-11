import { Router } from 'express';
import {
  createInvoiceHandler,
  getInvoiceHandler,
  listInvoicesHandler,
  processOcrHandler,
  updateInvoiceHandler,
  uploadUrlHandler,
} from '../controllers/invoice.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  createInvoiceSchema,
  updateInvoiceSchema,
  uploadUrlSchema,
} from '../validators/schemas';

const router = Router();

router.use(authenticate);

router.get('/', listInvoicesHandler);
router.post('/upload-url', validate({ body: uploadUrlSchema }), uploadUrlHandler);
router.post('/', validate({ body: createInvoiceSchema }), createInvoiceHandler);
router.post('/:id/process', processOcrHandler);
router.get('/:id', getInvoiceHandler);
router.put('/:id', validate({ body: updateInvoiceSchema }), updateInvoiceHandler);

export default router;
