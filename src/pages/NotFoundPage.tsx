import { Link } from "@/router/Link"

/** What an address that leads nowhere shows. */
export function NotFoundPage(
  /** No external configuration. */
  _props: Props,
) {
  return (
    <div className="px-5 py-16 text-center">
      <h1 className="font-serif text-3xl">There’s no page here</h1>
      <Link href="/" className="book-link mt-4 inline-block py-2">
        Go to the contents
      </Link>
    </div>
  )
}

type Props = Record<string, never>
