'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format } from 'date-fns';
import { CalendarIcon, Loader2, UploadCloud } from 'lucide-react';

import { getTotalFromInvoice } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import type { Expense } from '@/lib/types';
import Image from 'next/image';

const formSchema = z.object({
  amount: z.coerce.number().positive({ message: 'Amount must be positive.' }),
  date: z.date(),
  description: z.string().min(2, {
    message: 'Description must be at least 2 characters.',
  }),
});

interface ExpenseFormProps {
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  setActiveView: (view: 'dashboard' | 'add' | 'list') => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
}

export default function ExpenseForm({ addExpense, setActiveView, fileInputRef }: ExpenseFormProps) {
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [method, setMethod] = React.useState<'manual' | 'ocr'>('manual');
  const [preview, setPreview] = React.useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: 0,
      date: new Date(),
      description: '',
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    addExpense({
      ...values,
      date: values.date.toISOString(),
      amount: Number(values.amount),
      method,
    });
    toast({
      title: 'Expense Added',
      description: 'Your expense has been successfully recorded.',
    });
    setActiveView('dashboard');
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    setPreview(URL.createObjectURL(file));
    setIsProcessing(true);
    setMethod('ocr');
    form.reset();
    form.setValue('date', new Date());

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const base64 = reader.result as string;
      const result = await getTotalFromInvoice(base64);

      if (result.error || !result.total) {
        toast({
          variant: 'destructive',
          title: 'AI Extraction Failed',
          description: result.error || 'Could not find a total on the invoice.',
        });
      } else {
        form.setValue('amount', result.total);
        form.setValue('description', `Invoice from ${format(new Date(), 'PPP')}`);
        toast({
          title: 'AI Extraction Successful',
          description: `The total amount of $${result.total.toFixed(2)} was extracted.`,
        });
      }
      setIsProcessing(false);
    };
    reader.onerror = () => {
      toast({
        variant: 'destructive',
        title: 'File Read Error',
        description: 'There was an error reading your file.',
      });
      setIsProcessing(false);
    }
  };

  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.removeAttribute('capture');
      fileInputRef.current.click();
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Add a New Expense</CardTitle>
              <CardDescription>
                Fill in the details below or upload an invoice to get started.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          className="pl-7"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Groceries, Dinner, etc." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={'outline'}
                            className={cn(
                              'w-[240px] pl-3 text-left font-normal',
                              !field.value && 'text-muted-foreground'
                            )}
                          >
                            {field.value ? (
                              format(field.value, 'PPP')
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) =>
                            date > new Date() || date < new Date('1900-01-01')
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button type="submit" disabled={isProcessing}>
                {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Add Expense
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <div className="space-y-4">
        <Card className="relative flex h-64 flex-col items-center justify-center border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors">
            <div
              className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center text-center"
              onClick={handleUploadClick}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  <p className="mt-4 font-semibold">Analyzing Invoice...</p>
                  <p className="text-sm text-muted-foreground">This may take a moment.</p>
                </>
              ) : preview ? (
                  <Image
                    src={preview}
                    alt="Invoice preview"
                    fill
                    className="object-contain p-2"
                  />
              ) : (
                <>
                  <UploadCloud className="h-10 w-10 text-muted-foreground" />
                  <p className="mt-4 font-semibold">Upload an Invoice</p>
                  <p className="text-sm text-muted-foreground">
                    Click here to automatically fill the amount.
                  </p>
                </>
              )}
            </div>
          <Input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
            disabled={isProcessing}
          />
        </Card>
        <Form {...form}>
            <FormDescription>
                Use our AI-powered OCR to extract the total amount directly from your invoice photos.
            </FormDescription>
        </Form>
      </div>
    </div>
  );
}
