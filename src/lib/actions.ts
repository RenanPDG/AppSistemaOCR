'use server';
import { extractInvoiceTotal } from '@/ai/flows/extract-invoice-total';

export async function getTotalFromInvoice(photoDataUri: string) {
  try {
    const result = await extractInvoiceTotal({ photoDataUri });
    if (result && typeof result.totalAmount === 'number') {
        return { total: result.totalAmount };
    }
    return { error: 'Failed to extract a valid total from the invoice.' };
  } catch (error) {
    console.error('Error in getTotalFromInvoice action:', error);
    return { error: 'An unexpected error occurred while processing the invoice.' };
  }
}
