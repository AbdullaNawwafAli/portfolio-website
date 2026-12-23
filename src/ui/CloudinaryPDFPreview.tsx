import { useState, useEffect } from "react"
import { Button } from "./shadcn/button"
import { Card, CardContent } from "./shadcn/card"
import { ExternalLink, ChevronLeft, ChevronRight } from "lucide-react"

const CloudinaryPDFPreview = ({ cloudinary_id }: { cloudinary_id: string }) => {
  const [currentPage, setCurrentPage] = useState(1)
  const [probed, setProbed] = useState<{ url: string; exists: boolean }>()
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME

  const pdfUrl = `https://res.cloudinary.com/${cloudName}/image/upload/${cloudinary_id}.pdf`

  const getPageUrl = (page: number) =>
    `https://res.cloudinary.com/${cloudName}/image/upload/pg_${page}/${cloudinary_id}.jpg`

  // Cloudinary doesn't report a page count, so probe whether the next page exists
  const nextPageUrl = getPageUrl(currentPage + 1)

  useEffect(() => {
    const probe = new window.Image()
    probe.onload = () => setProbed({ url: nextPageUrl, exists: true })
    probe.onerror = () => setProbed({ url: nextPageUrl, exists: false })
    probe.src = nextPageUrl

    return () => {
      probe.onload = null
      probe.onerror = null
    }
  }, [nextPageUrl])

  const isLastPage = probed?.url === nextPageUrl && !probed.exists

  return (
    <div className="flex flex-col gap-2">
      <Card>
        <CardContent className="p-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary already renders and sizes the page */}
          <img
            key={currentPage}
            src={getPageUrl(currentPage)}
            alt={`Page ${currentPage}`}
            className="w-full"
          />
        </CardContent>
      </Card>
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCurrentPage((p) => p - 1)}
          disabled={currentPage === 1}
        >
          <ChevronLeft className="h-4 w-4" />
          Prev
        </Button>
        <span className="text-sm text-muted-foreground">
          Page {currentPage}
          {isLastPage ? ` of ${currentPage}` : ""}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCurrentPage((p) => p + 1)}
          disabled={isLastPage}
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      <Button variant="link" size="sm" className="self-end" asChild>
        <a href={pdfUrl} target="_blank" rel="noopener noreferrer">
          Open in new tab
          <ExternalLink className="ml-1 h-3 w-3" />
        </a>
      </Button>
    </div>
  )
}

export default CloudinaryPDFPreview
