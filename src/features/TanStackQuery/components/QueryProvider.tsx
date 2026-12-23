"use client"

import { QueryClientProvider } from "@tanstack/react-query"
import React, { useState } from "react"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import { getQueryClient } from "../lib/getQueryClient"

interface QueryProviderProps {
  children: React.ReactNode
}

const QueryProvider = ({ children }: QueryProviderProps) => {
  const [queryClient] = useState(getQueryClient)

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* Left out of production builds automatically */}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}

export default QueryProvider
