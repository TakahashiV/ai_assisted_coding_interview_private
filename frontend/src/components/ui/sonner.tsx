import { Toaster as Sonner, type ToasterProps } from "sonner";

/** Mount once in App. Then call `toast.success("Saved")` / `toast.error("...")` from anywhere. */
function Toaster(props: ToasterProps) {
  return <Sonner position="bottom-right" richColors closeButton {...props} />;
}

export { Toaster };
