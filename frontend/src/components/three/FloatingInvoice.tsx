import React from 'react';
import { InvoiceSlab } from '@/components/three/financeMeshes';

interface FloatingInvoiceProps {
  position?: [number, number, number];
}

const FloatingInvoice: React.FC<FloatingInvoiceProps> = ({
  position = [0, 0, 0],
}) => <InvoiceSlab position={position} />;

export default FloatingInvoice;
