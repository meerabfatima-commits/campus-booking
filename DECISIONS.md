# Rendering decisions

| Page | Strategy | Reason |
| --- | --- | --- |
| `/` | SSG | The content is the same for everyone and needs no API data, so it is built once and served as a static file. |
| `/resources` | SSR (dynamic, `no-store`) | The result depends on the search text and page number, and stock should be current on every visit. |
| `/resources/[id]` | ISR (`revalidate = 60`) | Equipment details rarely change, so a cached page is fast. Availability can be up to about a minute old, which is safe because the API checks stock again when a loan is created. |
| `/dashboard` | Client Component (inside a dynamic server page) | Loans are private and change as the user works. TanStack Query provides loading and error states, optimistic updates and rollback. |
| `/staff` | SSR (dynamic) | The role is read from the session and checked on the server for each request before staff data is returned. |
| `/login` | SSR page with a Client Component form | The server validates the return path from the URL. The form needs browser state for errors and pending status. |
| `/forbidden` | SSG | It is a fixed message with no user data. |

The shared layout and footer are Server Components. The navigation bar is a Client Component that reads the session in
the browser, because reading it in the layout would make every page dynamic and remove SSG and ISR.
