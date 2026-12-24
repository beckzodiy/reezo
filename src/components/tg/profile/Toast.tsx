import { AnimatePresence, motion } from "framer-motion";
import { Icon } from "./parts";

/** A short message at the bottom, over everything else */
export default function Toast({ toast }: { toast: { text: string; isError?: boolean } | null }) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.text}
          role={toast.isError ? "alert" : "status"}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="pf-toast"
        >
          <Icon name={toast.isError ? "bold-x" : "check-circle"} size={22} />
          <span>{toast.text}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
