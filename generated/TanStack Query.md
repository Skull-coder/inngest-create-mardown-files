# TanStack Query

TanStack Query (formerly React Query) is a powerful data-fetching and state management library for JavaScript applications. It simplifies handling server state, caching, synchronization, and background updates with minimal boilerplate.

## Subtopics: Hooks

### **useQuery**
- Fetches, caches, and synchronizes data from a server or async function.
- Automatically handles loading, error, and success states.
- Supports stale data re-fetching on window focus or intervals.
- Returns `{ data, isLoading, error }` for easy UI integration.
- Can be customized with query keys for caching and refetching.

### **useMutation**
- Handles create, update, and delete operations on the server.
- Provides `mutate` function to trigger the mutation.
- Tracks loading, error, and success states.
- Integrates with `onSuccess` and `onError` callbacks for side effects.
- Can invalidate related queries to refresh cached data.

### **useInfiniteQuery**
- Fetches paginated or infinite scroll data from APIs.
- Automatically manages "next page" fetching via `fetchNextPage`.
- Returns `data.pages` array for rendering combined results.
- Supports `getNextPageParam` to determine the next page cursor.
- Handles loading more states and error recovery.

### **useQueries**
- Executes multiple `useQuery` hooks in parallel from an array of configs.
- Returns an array of query results objects.
- Ideal for dashboards or pages needing independent data.
- Each query has its own caching, loading, and error states.
- Reduces nested hook calls and keeps code clean.

### **useIsFetching**
- Returns the number of queries currently fetching in the background.
- Useful for displaying a global loading spinner.
- Does not count mutations or idle queries.
- Updates reactively as fetch status changes.
- Works across all query caches in the app.

### **useQueryClient**
- Provides access to the TanStack Query client instance.
- Enables manual cache operations like `invalidateQueries` or `setQueryData`.
- Useful for optimistic updates or clearing cache.
- Can be called inside components or custom hooks.
- Allows prefetching data before it is requested.