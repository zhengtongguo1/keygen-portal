import { toast } from "@/lib/toast"

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    toast({ message: "已复制到剪贴板" })
    return true
  } catch (err) {
    console.error(err)
    toast({
      message: "复制失败",
      description: "请稍后重试",
      variant: "error",
    })
    return false
  }
}
