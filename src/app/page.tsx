
"use client";

import { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash2, PlusCircle, IndianRupee, Download, BarChart2, History } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Expense {
  id: string;
  amount: number;
  description: string;
  notes: string;
  date: string;
}

interface MonthlyReportData {
    name: string;
    total: number;
}

interface PastMonthData {
  year: number;
  month: number;
  monthName: string;
}

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [amount, setAmount] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [monthlyReportData, setMonthlyReportData] = useState<MonthlyReportData[]>([]);
  const [showClearDataDialog, setShowClearDataDialog] = useState(false);
  const [pastMonthsWithData, setPastMonthsWithData] = useState<PastMonthData[]>([]);
  const [monthToClear, setMonthToClear] = useState<{year?: number, month?: number} | null>(null);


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
      generateMonthlyReportData();
      generatePastMonthsData();
    } catch (error) {
      console.error("Failed to save expenses to localStorage", error);
    }
  }, [expenses]);
  
  const generateMonthlyReportData = () => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyExpenses = expenses.filter(expense => {
        const expenseDate = new Date(expense.id);
        return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
    });

    const chartData = monthlyExpenses.map(expense => ({
        name: `${expense.description} (${new Date(expense.id).toLocaleDateString('en-GB', { day: '2-digit', month: 'short'})})`,
        total: expense.amount,
    })).sort((a,b) => {
      const dateA = new Date(expenses.find(e => a.name.startsWith(e.description))!.id);
      const dateB = new Date(expenses.find(e => b.name.startsWith(e.description))!.id);
      return dateA.getTime() - dateB.getTime();
    });
    
    setMonthlyReportData(chartData);
  }

  const generatePastMonthsData = () => {
    const pastMonths: { [key: string]: PastMonthData } = {};
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    expenses.forEach(expense => {
      const expenseDate = new Date(expense.id);
      const month = expenseDate.getMonth();
      const year = expenseDate.getFullYear();

      if (year < currentYear || (year === currentYear && month < currentMonth)) {
        const key = `${year}-${month}`;
        if (!pastMonths[key]) {
          pastMonths[key] = {
            year,
            month,
            monthName: expenseDate.toLocaleString('default', { month: 'long' }),
          };
        }
      }
    });

    setPastMonthsWithData(Object.values(pastMonths).sort((a, b) => b.year - a.year || b.month - a.month));
  };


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
      date: new Date().toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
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

  const handleDownloadExcel = (year?: number, month?: number) => {
    const isPastMonth = year !== undefined && month !== undefined;
    const reportYear = isPastMonth ? year : new Date().getFullYear();
    const reportMonth = isPastMonth ? month : new Date().getMonth();
    
    const monthlyExpenses = expenses.filter(expense => {
        const expenseDate = new Date(expense.id);
        return expenseDate.getMonth() === reportMonth && expenseDate.getFullYear() === reportYear;
    });

    if (monthlyExpenses.length === 0) {
      toast({
        title: "No expenses",
        description: "There are no expenses for the selected month to export.",
        variant: "destructive",
      });
      return;
    }

    const reportData = monthlyExpenses.map(({ amount, description, notes, date }) => ({
      Date: date,
      Description: description,
      Notes: notes,
      Amount: amount,
    })).sort((a,b) => new Date(expenses.find(ex => ex.date === a.Date)!.id).getTime() - new Date(expenses.find(ex => ex.date === b.Date)!.id).getTime());

    const worksheet = XLSX.utils.json_to_sheet(reportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Expenses");

    worksheet["!cols"] = [
        { wch: 25 }, 
        { wch: 40 }, 
        { wch: 50 },
        { wch: 15 },
    ];

    XLSX.writeFile(workbook, `MyKharcha_Report_${reportYear}_${String(reportMonth! + 1).padStart(2, '0')}.xlsx`);
    
    if (isPastMonth) {
      setMonthToClear({year: reportYear, month: reportMonth});
      setShowClearDataDialog(true);
    }
  }

  const handleClearMonthData = () => {
    if (!monthToClear) return;
    const { year, month } = monthToClear;

    const remainingExpenses = expenses.filter(expense => {
      const expenseDate = new Date(expense.id);
      return expenseDate.getMonth() !== month || expenseDate.getFullYear() !== year;
    });
    setExpenses(remainingExpenses);
    setShowClearDataDialog(false);

    const monthName = new Date(year!, month!).toLocaleString('default', { month: 'long' });
    toast({
      title: "Success",
      description: `Data for ${monthName} ${year} has been cleared.`,
    });
    setMonthToClear(null);
  }

  const totalExpenses = expenses.reduce((acc, expense) => acc + expense.amount, 0);

  const currentMonthDate = new Date();
  const currentMonth = currentMonthDate.getMonth();
  const currentYear = currentMonthDate.getFullYear();
  const monthlyExpenses = expenses.filter(expense => {
      const expenseDate = new Date(expense.id);
      return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
  });
  const monthlyTotal = monthlyExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  return (
    <>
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
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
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
                  <div className="border rounded-md max-h-96 overflow-auto">
                    <Table>
                      <TableHeader className="sticky top-0 bg-background">
                        <TableRow>
                          <TableHead>Description</TableHead>
                          <TableHead>Notes</TableHead>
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
                              <TableCell className="text-sm text-muted-foreground">{expense.notes}</TableCell>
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
                            <TableCell colSpan={5} className="text-center text-muted-foreground py-12">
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
                          <BarChart2 className="h-6 w-6" />
                          Monthly Report for {new Date().toLocaleString('default', { month: 'long' })}
                      </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-center">
                          <div className="bg-secondary/50 p-4 rounded-lg">
                              <p className="text-sm text-muted-foreground">Total Expenses</p>
                              <p className="text-2xl font-bold">₹{monthlyTotal.toFixed(2)}</p>
                          </div>
                          <div className="bg-secondary/50 p-4 rounded-lg">
                              <p className="text-sm text-muted-foreground">No. of Expenses</p>
                              <p className="text-2xl font-bold">{monthlyExpenses.length}</p>
                          </div>
                          <div className="col-span-2 md:col-span-1 bg-secondary/50 p-4 rounded-lg">
                              <Button onClick={() => handleDownloadExcel()} className="w-full h-full">
                                  <Download className="mr-0 md:mr-2 h-5 w-5" />
                                  <span className="hidden md:inline">Download Report</span>
                              </Button>
                          </div>
                      </div>

                      {monthlyReportData.length > 0 ? (
                        <ChartContainer config={{
                            total: {
                              label: "Total",
                              color: "hsl(var(--primary))",
                            },
                          }} className="min-h-[300px] w-full">
                            <BarChart accessibilityLayer data={monthlyReportData} margin={{ top: 20, right: 20, bottom: 60, left: 20 }}>
                                <CartesianGrid vertical={false} />
                                <XAxis
                                    dataKey="name"
                                    tickLine={false}
                                    tickMargin={10}
                                    axisLine={false}
                                    angle={-45}
                                    textAnchor="end"
                                    interval={0}
                                    height={1}
                                    tick={{ fontSize: 12 }}
                                />
                                <YAxis />
                                <ChartTooltip 
                                  cursor={false}
                                  content={<ChartTooltipContent 
                                    labelFormatter={(value, payload) => {
                                      if (payload && payload.length) {
                                        return <div>{payload[0].payload.name}</div>
                                      }
                                      return value;
                                    }}
                                    formatter={(value) => [`₹${(value as number).toFixed(2)}`, "Amount"]}
                                  />} 
                                />
                                <Bar dataKey="total" fill="var(--color-total)" radius={4} />
                            </BarChart>
                        </ChartContainer>
                      ) : (
                        <div className="text-center text-muted-foreground py-12">
                          No expenses this month to display in chart.
                        </div>
                      )}
                  </CardContent>
              </Card>
          </div>

          {pastMonthsWithData.length > 0 && (
             <div className="mt-8">
                <Card className="shadow-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <History className="h-6 w-6" />
                            Past Reports
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-muted-foreground text-sm">Download a report for a past month. The data for that month will be cleared from the app after downloading.</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {pastMonthsWithData.map(({ year, month, monthName }) => (
                                <Button
                                    key={`${year}-${month}`}
                                    onClick={() => handleDownloadExcel(year, month)}
                                    variant="outline"
                                >
                                    <Download className="mr-2 h-5 w-5" />
                                    {monthName} {year}
                                </Button>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
          )}
        </main>

        <footer className="py-6 border-t bg-background">
          <div className="container text-center text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} MyKharcha. All Rights Reserved.</p>
          </div>
        </footer>
      </div>

      <AlertDialog open={showClearDataDialog} onOpenChange={setShowClearDataDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear Month's Data?</AlertDialogTitle>
            <AlertDialogDescription>
              You've downloaded the report for {monthToClear ? new Date(monthToClear.year!, monthToClear.month!).toLocaleString('default', { month: 'long', year: 'numeric'}) : ''}. 
              Would you like to clear all expenses for this month? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setMonthToClear(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleClearMonthData}>Yes, Clear Data</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
