'use server';

/**
 * @fileOverview An invoice total extraction AI agent.
 *
 * - extractInvoiceTotal - A function that handles the invoice total extraction process.
 * - ExtractInvoiceTotalInput - The input type for the extractInvoiceTotal function.
 * - ExtractInvoiceTotalOutput - The return type for the extractInvoiceTotal function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractInvoiceTotalInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of an invoice, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ExtractInvoiceTotalInput = z.infer<typeof ExtractInvoiceTotalInputSchema>;

const ExtractInvoiceTotalOutputSchema = z.object({
  totalAmount: z
    .number()
    .describe('The total amount due on the invoice, as a number.'),
});
export type ExtractInvoiceTotalOutput = z.infer<typeof ExtractInvoiceTotalOutputSchema>;

export async function extractInvoiceTotal(input: ExtractInvoiceTotalInput): Promise<ExtractInvoiceTotalOutput> {
  return extractInvoiceTotalFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractInvoiceTotalPrompt',
  input: {schema: ExtractInvoiceTotalInputSchema},
  output: {schema: ExtractInvoiceTotalOutputSchema},
  prompt: `You are an expert accounting assistant specializing in extracting the total amount due from invoices.

You will use this information from the invoice photo to identify and extract the total amount due. The amount extracted should be a number.

Invoice Photo: {{media url=photoDataUri}}`,
});

const extractInvoiceTotalFlow = ai.defineFlow(
  {
    name: 'extractInvoiceTotalFlow',
    inputSchema: ExtractInvoiceTotalInputSchema,
    outputSchema: ExtractInvoiceTotalOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
