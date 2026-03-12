import { Injectable } from '@angular/core'

export interface PrintOptions {
  printSectionId: string
  printTitle?: string
  useExistingCss?: boolean
  printDelay?: number
}

@Injectable({ providedIn: 'root' })
export class PrintService {
  /**
   * Prints the contents of a DOM element by ID.
   * Replacement for the ngx-print directive.
   */
  print(options: PrintOptions): void {
    const {
      printSectionId,
      printTitle = document.title,
      useExistingCss = true,
      printDelay = 200,
    } = options

    const printContent = document.getElementById(printSectionId)
    if (!printContent) {
      console.warn(`PrintService: element with id "${printSectionId}" not found`)
      return
    }

    const printWindow = window.open('', '_blank', 'width=800,height=600')
    if (!printWindow) {
      console.warn('PrintService: unable to open print window (popup blocked?)')
      return
    }

    printWindow.document.open()
    printWindow.document.write(`
      <html>
        <head>
          <title>${printTitle}</title>
          ${useExistingCss ? this.getExistingStyles() : ''}
        </head>
        <body>${printContent.innerHTML}</body>
      </html>
    `)
    printWindow.document.close()

    setTimeout(() => {
      printWindow.focus()
      printWindow.print()
      printWindow.close()
    }, printDelay)
  }

  private getExistingStyles(): string {
    const styles: string[] = []

    // Copy <link> stylesheets
    document.querySelectorAll('link[rel="stylesheet"]').forEach((link: Element) => {
      styles.push(link.outerHTML)
    })

    // Copy <style> blocks
    document.querySelectorAll('style').forEach((style: Element) => {
      styles.push(style.outerHTML)
    })

    return styles.join('\n')
  }
}
