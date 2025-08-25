"use client";

import { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash2, PlusCircle, IndianRupee, BookOpen, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Expense {
  id: string;
  amount: number;
  description: string;
  notes: string;
  date: string;
}

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [amount, setAmount] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedExpenses = localStorage.getItem("expenses");
      if (storedExpenses) {
        setExpenses(JSON.parse(storedExpenses));
      }
    } catch (error) {
      console.error("Failed to parse expenses from localStorage", error);
      setExpenses([]);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("expenses", JSON.stringify(expenses));
    } catch (error) {
      console.error("Failed to save expenses to localStorage", error);
    }
  }, [expenses]);

  const handleAddExpense = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!amount || !description) {
      toast({
        title: "Error",
        description: "Please fill in both amount and description.",
        variant: "destructive",
      });
      return;
    }

    const newExpense: Expense = {
      id: new Date().toISOString(),
      amount: parseFloat(amount),
      description,
      notes,
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
    };

    setExpenses([newExpense, ...expenses]);
    setAmount("");
    setDescription("");
    setNotes("");
    toast({
      title: "Success",
      description: "Expense added successfully.",
    });
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(expenses.filter((expense) => expense.id !== id));
    toast({
      title: "Success",
      description: "Expense deleted successfully.",
    });
  };
  
  const getMonthlyReport = () => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyExpenses = expenses.filter(expense => {
        const expenseDate = new Date(expense.id);
        return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
    });
    const total = monthlyExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    toast({
        title: "Current Month's Report",
        description: `You have ${monthlyExpenses.length} expenses this month, totaling ₹${total.toFixed(2)}.`,
    });
  }

  const handleDownloadExcel = () => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyExpenses = expenses.filter(expense => {
        const expenseDate = new Date(expense.id);
        return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
    });

    if (monthlyExpenses.length === 0) {
      toast({
        title: "No expenses",
        description: "There are no expenses for the current month to export.",
        variant: "destructive",
      });
      return;
    }

    const reportData = monthlyExpenses.map(({ amount, description, notes, date }) => ({
      Date: date,
      Description: description,
      Notes: notes,
      Amount: amount,
    }));

    const worksheet = XLSX.utils.json_to_sheet(reportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Expenses");

    // Set column widths
    worksheet["!cols"] = [
        { wch: 25 }, // Date
        { wch: 40 }, // Description
        { wch: 50 }, // Notes
        { wch: 15 }, // Amount
    ];

    XLSX.writeFile(workbook, `MyKharcha_Report_${currentYear}_${currentMonth + 1}.xlsx`);
  }

  const totalExpenses = expenses.reduce((acc, expense) => acc + expense.amount, 0);

  return (
    <div className="flex flex-col min-h-screen bg-secondary/40">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center">
          <div className="mr-4 flex items-center">
            <IndianRupee className="h-6 w-6 mr-2" />
            <span className="font-bold text-lg">MyKharcha</span>
          </div>
        </div>
      </header>

      <main className="flex-1 container py-8 px-4 md:px-8">
        <div className="grid gap-8 md:grid-cols-1 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PlusCircle className="h-6 w-6" />
                  Add New Expense
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddExpense} className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="amount" className="font-medium">Amount (₹)</label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="e.g. 1500"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="text-base"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="description" className="font-medium">Description</label>
                    <Input
                      id="description"
                      placeholder="e.g. Dinner with family"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="text-base"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="notes" className="font-medium">Notes</label>
                    <Textarea
                      id="notes"
                      placeholder="e.g. Paid for everyone"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="text-base"
                    />
                  </div>
                  <Button type="submit" className="w-full text-base" size="lg">
                    <PlusCircle className="mr-2 h-5 w-5" />
                    Add Expense
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-3">
            <Card className="shadow-lg">
              <CardHeader>
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                    <CardTitle>Your Expenses</CardTitle>
                    <div className="text-left md:text-right">
                        <p className="text-sm text-muted-foreground">Total</p>
                        <p className="text-2xl font-bold">₹{totalExpenses.toFixed(2)}</p>
                    </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="border rounded-md">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead className="text-center">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {expenses.length > 0 ? (
                        expenses.map((expense) => (
                          <TableRow key={expense.id}>
                            <TableCell className="font-medium">{expense.description}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">{expense.date}</TableCell>
                            <TableCell className="text-right font-semibold">₹{expense.amount.toFixed(2)}</TableCell>
                            <TableCell className="text-center">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-red-500 hover:text-red-600"
                                onClick={() => handleDeleteExpense(expense.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-muted-foreground py-12">
                            No expenses yet. Add one to get started!
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        <div className="mt-8">
            <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <BookOpen className="h-6 w-6" />
                        Monthly Report
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-muted-foreground">
                        Generate a summary or download an Excel report of your expenses for the current month.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Button onClick={getMonthlyReport} variant="outline" className="w-full">
                            Generate Report
                        </Button>
                        <Button onClick={handleDownloadExcel} variant="outline" className="w-full">
                            <Download className="mr-2 h-5 w-5" />
                            Download Excel
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
      </main>

      <footer className="py-6 border-t bg-background">
        <div className="container text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} MyKharcha. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
}
