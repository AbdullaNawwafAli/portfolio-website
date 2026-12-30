"use client"

import { QueryClientProvider } from "@tanstack/react-query"
import React, { useState } from "react"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import { getQueryClient } from "./getQueryClient"

interface QueryProviderProps {
  children: React.ReactNode
}

/**
 * Gives every page access to the fetched data. The developer tools are left out
 * of production builds automatically.
 */
const QueryProvider = ({ children }: QueryProviderProps) => {
  const [queryClient] = useState(getQueryClient)

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}

export default QueryProvider
