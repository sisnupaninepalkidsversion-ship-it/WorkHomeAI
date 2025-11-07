import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      cacheTime: 1000 * 60 * 30, // 30 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export const metadata = {
  title: "WorkHomeAI - Making Life Easier for Generations",
  description:
    "WorkHomeAI is an intelligent conversational platform designed to help with work tasks, home management, creative projects, coding, research, and daily life. Making life easier for generations through advanced AI assistance.",
  keywords:
    "AI assistant, work from home, productivity, home management, ChatGPT, artificial intelligence, virtual assistant",
  openGraph: {
    title: "WorkHomeAI - Making Life Easier for Generations",
    description: "Intelligent AI assistant for work and home management",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="icon"
          href="https://ucarecdn.com/92fa6845-6020-412e-b7b4-c65cdb3f60ff/-/format/auto/"
        />
      </head>
      <body className="antialiased">
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      </body>
    </html>
  );
}
