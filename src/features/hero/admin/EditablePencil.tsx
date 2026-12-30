import { SquarePen } from "lucide-react"

/** Shown by Hero.css while its .editable parent is hovered or focused */
const EditablePencil = () => (
  <span className="editable-pencil" aria-hidden="true">
    <SquarePen />
  </span>
)

export default EditablePencil
