# Portfolio website

## UI components

- Build UI from the shadcn components in `src/ui/shadcn`, using all their parts (for example `EmptyHeader`, `EmptyMedia` and `EmptyContent` inside `Empty`), instead of raw HTML controls or hand-made versions.
- If the component you need isn't there yet, add the shadcn one to `src/ui/shadcn`, styled with the site's colour tokens.
- If a component doesn't quite fit, alter it only when necessary: try its props, variants and `className` first, then add a variant or edit the file in `src/ui/shadcn`. Check its other uses when you edit it.
- Write custom markup only when shadcn has nothing suitable.

## Structure

- Give each feature one folder in `src/features`, laid out as described in the README. Don't nest features.
- Visitors and the Admin share pages and components: add the Admin's controls with an `isAdmin` prop instead of making a second version. Check the session on the server for every change, as the README explains.
- Put code that several features use in `src/ui`, `src/lib`, `src/utils` or `src/schemas`, not inside one of them.

## Comments

- Put a short `/** */` comment above every function, component and page, saying what it is for.
- Don't write comments inside function bodies or JSX. If something isn't obvious, give the reason in the comment above, or use a clearer name or a small named function.
- Generated files in `src/ui/shadcn`, tool directives such as `eslint-disable`, and CSS are exceptions.
