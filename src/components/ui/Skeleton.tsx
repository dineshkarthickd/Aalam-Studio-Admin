export const Skeleton = ({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) => {
    return (
        <div
            className={`skeleton animate-pulse rounded-md bg-muted ${className}`}
            {...props}
        />
    )
}
