import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Archive,
  BarChart,
  Calculator,
  FileDown,
  FilePlus,
  Github,
  Lightbulb,
  ShieldCheck,
  Table,
  Target,
  Trash2,
} from "lucide-react";
import Image from 'next/image';

const features = [
  {
    icon: <FilePlus className="h-8 w-8 text-primary" />,
    title: "Add Expenses Easily",
    description: "Enter an amount, description, and an optional note. The current date is recorded automatically, and all entries are stored safely in Excel.",
  },
  {
    icon: <Table className="h-8 w-8 text-primary" />,
    title: "View Your Monthly Expenses",
    description: "Displays expenses in a neat, table-like format. Each entry has a row number, making it easy to track and manage.",
  },
  {
    icon: <Trash2 className="h-8 w-8 text-primary" />,
    title: "Delete Mistakes Quickly",
    description: "If you entered something wrong, you can delete any entry by its number. This helps keep your records clean and accurate.",
  },
  {
    icon: <Calculator className="h-8 w-8 text-primary" />,
    title: "Calculate Monthly Totals",
    description: "Shows the total spending for the selected month, helping you check if you are staying within your budget.",
  },
  {
    icon: <BarChart className="h-8 w-8 text-primary" />,
    title: "Summarize Across Months",
    description: "Generates a quick overview of total expenses month by month, letting you compare your spending habits over time.",
  },
  {
    icon: <FileDown className="h-8 w-8 text-primary" />,
    title: "Export to CSV",
    description: "Convert your Excel-based records into a .csv file for further analysis in Excel, Google Sheets, or other tools.",
  },
  {
    icon: <Archive className="h-8 w-8 text-primary" />,
    title: "Simple & Organized Storage",
    description: "Each month has its own Excel file (e.g., expenses_2024-October.xlsx), keeping things structured and easy to find.",
  },
];

const howItWorksSteps = [
  {
    title: "Start the program",
    description: "Open your terminal or command prompt and run the KharchaBook executable.",
  },
  {
    title: "Select the month",
    description: "You'll be prompted to choose a month. Simply press Enter to use the current month.",
  },
  {
    title: "Use the menu",
    description: "A simple menu from 1 to 7 lets you add, view, delete, calculate totals, or export your data.",
  },
  {
    title: "Data is always safe",
    description: "Your expense data is stored locally in Excel files, so you have full control and never lose it.",
  },
]

const productivityTips = [
  {
    icon: <Target className="h-6 w-6 text-accent-foreground" />,
    title: "Budgeting Tip",
    description: "After exporting your CSV, create simple charts (like Pie or Bar) in Excel/Sheets to visualize spending categories.",
  },
  {
    icon: <Lightbulb className="h-6 w-6 text-accent-foreground" />,
    title: "Consistency Tip",
    description: "Make it a habit to record expenses daily. It takes less than a minute and keeps your records accurate.",
  },
  {
    icon: <ShieldCheck className="h-6 w-6 text-accent-foreground" />,
    title: "Backup Tip",
    description: "Keep your expenses_*.xlsx files in a cloud storage service like Google Drive or Dropbox for safe, accessible backups.",
  }
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <div className="mr-4 flex items-center">
            <Calculator className="h-6 w-6 mr-2" />
            <span className="font-bold">KharchaBook</span>
          </div>
          <div className="flex flex-1 items-center justify-end space-x-2">
            <Button variant="ghost" size="icon" asChild>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer">
                <Github className="h-5 w-5" />
                <span className="sr-only">GitHub</span>
              </a>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="py-16 md:py-24 lg:py-32 text-center">
          <div className="container">
            <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl text-primary">
              KharchaBook
            </h1>
            <p className="mt-4 text-xl text-muted-foreground max-w-2xl mx-auto">
              Track your monthly expenses with ease.
            </p>
            <p className="mt-4 max-w-2xl mx-auto text-primary/80">
              KharchaBook is a simple command-line tool for lightweight expense tracking. This web page serves as its documentation and feature guide.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Button size="lg" style={{ backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))' }} className="hover:opacity-90">
                Download Now
              </Button>
              <Button size="lg" variant="outline">
                View on GitHub
              </Button>
            </div>
          </div>
        </section>

        <section id="features" className="py-16 md:py-24 bg-secondary">
          <div className="container">
            <h2 className="text-3xl font-bold text-center text-primary mb-12">
              Features
            </h2>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, index) => (
                <Card key={index} className="flex flex-col text-center items-center p-6 transition-transform transform hover:-translate-y-2">
                  <div className="p-4 bg-accent/20 rounded-full mb-4">
                    {feature.icon}
                  </div>
                  <CardHeader className="p-0">
                    <CardTitle className="text-primary">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 mt-2">
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="py-16 md:py-24">
          <div className="container">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-primary mb-8">
                  How It Works
                </h2>
                <div className="flex flex-col gap-6">
                  {howItWorksSteps.map((step, index) => (
                    <div key={index} className="flex items-start">
                      <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg mr-4">
                        {index + 1}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-primary">{step.title}</h3>
                        <p className="text-muted-foreground">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-lg overflow-hidden shadow-2xl">
                <Image 
                  src="https://picsum.photos/600/400" 
                  alt="A screenshot of the KharchaBook command-line interface"
                  width={600}
                  height={400}
                  className="w-full h-auto"
                  data-ai-hint="terminal screenshot"
                />
              </div>
            </div>
          </div>
        </section>

        <section id="tips" className="py-16 md:py-24 bg-secondary">
          <div className="container">
            <div className="max-w-3xl mx-auto">
              <Card className="bg-primary text-primary-foreground p-8" style={{backgroundColor: 'hsl(var(--primary))'}}>
                <CardHeader>
                  <CardTitle className="text-3xl text-center text-accent">Productivity & Future Ideas</CardTitle>
                </CardHeader>
                <CardContent className="mt-4">
                  <div className="space-y-6">
                    {productivityTips.map((tip, index) => (
                      <div key={index} className="flex items-start gap-4">
                        <div className="p-2 bg-accent/20 rounded-full">{tip.icon}</div>
                        <div>
                          <h4 className="font-semibold text-primary-foreground">{tip.title}</h4>
                          <p className="text-primary-foreground/80">{tip.description}</p>
                        </div>
                      </div>
                    ))}
                     <div className="flex items-start gap-4">
                        <div className="p-2 bg-accent/20 rounded-full"><Lightbulb className="h-6 w-6 text-accent-foreground" /></div>
                        <div>
                          <h4 className="font-semibold text-primary-foreground">Future Ideas</h4>
                          <p className="text-primary-foreground/80">
                            Add categories (Food, Travel, Bills, Shopping) for better analysis in future versions.
                          </p>
                        </div>
                      </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-6 border-t bg-background">
        <div className="container text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} KharchaBook Web Guide v1.0. All Rights Reserved.</p>
          <p className="text-sm">Created to simplify expense tracking.</p>
        </div>
      </footer>
    </div>
  );
}
