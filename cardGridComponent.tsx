import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

const BASE_URL = "https://syncsphere-hiv6.onrender.com"

type CourseType = "Original" | "Partner" | string

interface Course {
    courseName: string
    courseCode: string
    description: string
    mainCategory: string
    shortCourse: string
    courseType: CourseType
    pricePaise: number
    priceUsdCents: number
    mangoId: string
    refundable: boolean
}

type CountryCode = "IN" | "US"

interface CourseGridProps {
    accentColor: string
    rowsPerPage: number
}

const EXTRA_FIELD: keyof Course = "mainCategory"
const EXTRA_FIELD_LABEL = "Category"

const theme = {
    cardBackground: "#FFFFFF",
    cardBorder: "#E7E5DE",
    pageText: "#1A1A19",
    bodyText: "#4B4A45",
    mutedText: "#8C8A82",
    skeletonBase: "#ECEAE3",
    skeletonHighlight: "#F5F4EF",
    errorText: "#B3261E",
    radius: 14,
    gap: 20,
}

const COLUMN_BREAKPOINTS = {
    mobile: 520,
    tablet: 900,
} as const

const COLUMNS_BY_SIZE = {
    mobile: 1,
    tablet: 2,
    desktop: 3,
} as const

function buildStyles(accentColor: string) {
    return {
        container: {
            width: "100%",
        } as React.CSSProperties,

        grid: (columns: number): React.CSSProperties => ({
            display: "grid",
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            gap: theme.gap,
        }),

        card: {
            display: "flex",
            flexDirection: "column",
            gap: 10,
            background: theme.cardBackground,
            border: `1px solid ${theme.cardBorder}`,
            borderRadius: theme.radius,
            padding: 20,
            boxSizing: "border-box",
        } as React.CSSProperties,

        cardHeaderRow: {
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
        } as React.CSSProperties,

        courseName: {
            margin: 0,
            fontSize: 17,
            lineHeight: 1.3,
            fontWeight: 600,
            color: theme.pageText,
        } as React.CSSProperties,

        badge: {
            flexShrink: 0,
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: 0.2,
            color: "#FFFFFF",
            background: accentColor,
            borderRadius: 999,
            padding: "4px 10px",
            whiteSpace: "nowrap",
        } as React.CSSProperties,

        description: {
            margin: 0,
            fontSize: 14,
            lineHeight: 1.5,
            color: theme.bodyText,
        } as React.CSSProperties,

        metaRow: {
            marginTop: "auto",
            paddingTop: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
        } as React.CSSProperties,

        price: {
            fontSize: 16,
            fontWeight: 700,
            color: accentColor,
        } as React.CSSProperties,

        category: {
            fontSize: 12,
            color: theme.mutedText,
        } as React.CSSProperties,

        stateWrap: {
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            gap: 8,
            padding: "48px 20px",
            border: `1px dashed ${theme.cardBorder}`,
            borderRadius: theme.radius,
        } as React.CSSProperties,

        stateTitle: {
            margin: 0,
            fontSize: 15,
            fontWeight: 600,
            color: theme.pageText,
        } as React.CSSProperties,

        stateSubtitle: {
            margin: 0,
            fontSize: 13,
            color: theme.mutedText,
        } as React.CSSProperties,

        notice: {
            margin: "0 0 16px 0",
            fontSize: 13,
            color: theme.mutedText,
        } as React.CSSProperties,

        retryButton: {
            marginTop: 4,
            border: "none",
            borderRadius: 999,
            padding: "8px 18px",
            fontSize: 13,
            fontWeight: 600,
            color: "#FFFFFF",
            background: accentColor,
            cursor: "pointer",
        } as React.CSSProperties,

        pagination: {
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 16,
            marginTop: 24,
        } as React.CSSProperties,

        pageButton: (disabled: boolean): React.CSSProperties => ({
            border: `1px solid ${disabled ? theme.cardBorder : accentColor}`,
            borderRadius: 8,
            padding: "6px 14px",
            fontSize: 13,
            fontWeight: 600,
            background: "transparent",
            color: disabled ? theme.mutedText : accentColor,
            cursor: disabled ? "not-allowed" : "pointer",
            opacity: disabled ? 0.6 : 1,
        }),

        pageIndicator: {
            fontSize: 13,
            color: theme.mutedText,
        } as React.CSSProperties,

        skeletonCard: {
            display: "flex",
            flexDirection: "column",
            gap: 12,
            background: theme.cardBackground,
            border: `1px solid ${theme.cardBorder}`,
            borderRadius: theme.radius,
            padding: 20,
            boxSizing: "border-box",
        } as React.CSSProperties,

        skeletonLine: (
            width: string | number,
            height = 12
        ): React.CSSProperties => ({
            width,
            height,
            borderRadius: 6,
            background: `linear-gradient(90deg, ${theme.skeletonBase} 25%, ${theme.skeletonHighlight} 37%, ${theme.skeletonBase} 63%)`,
            backgroundSize: "400% 100%",
            animation: "course-grid-shimmer 1.4s ease infinite",
        }),
    }
}

function useContainerColumns(
    containerRef: React.RefObject<HTMLElement>
): number {
    const [columns, setColumns] = React.useState<number>(
        COLUMNS_BY_SIZE.desktop
    )

    React.useLayoutEffect(() => {
        const el = containerRef.current
        if (!el || typeof ResizeObserver === "undefined") return

        const resolveColumns = (width: number) => {
            if (width < COLUMN_BREAKPOINTS.mobile) return COLUMNS_BY_SIZE.mobile
            if (width < COLUMN_BREAKPOINTS.tablet) return COLUMNS_BY_SIZE.tablet
            return COLUMNS_BY_SIZE.desktop
        }

        setColumns(resolveColumns(el.getBoundingClientRect().width))

        const observer = new ResizeObserver((entries) => {
            const entry = entries[0]
            if (!entry) return
            setColumns(resolveColumns(entry.contentRect.width))
        })
        observer.observe(el)

        return () => observer.disconnect()
    }, [containerRef])

    return columns
}

function getPageSize(columns: number, rowsPerPage: number) {
    return Math.max(1, columns) * Math.max(1, rowsPerPage)
}

function CourseGridSkeleton({
    columns,
    count,
    styles,
}: {
    columns: number
    count: number
    styles: ReturnType<typeof buildStyles>
}) {
    return (
        <div>
            <style>{`
        @keyframes course-grid-shimmer {
          0% { background-position: 100% 0; }
          100% { background-position: 0 0; }
        }
      `}</style>
            <div style={styles.grid(columns)}>
                {Array.from({ length: count }).map((_, i) => (
                    <div key={i} style={styles.skeletonCard}>
                        <div style={styles.skeletonLine("70%", 16)} />
                        <div style={styles.skeletonLine("100%", 12)} />
                        <div style={styles.skeletonLine("90%", 12)} />
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                marginTop: 8,
                            }}
                        >
                            <div style={styles.skeletonLine(60, 16)} />
                            <div style={styles.skeletonLine(80, 16)} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

async function getCourses(signal: AbortSignal): Promise<Course[]> {
    const res = await fetch(`${BASE_URL}/assignment/course-data`, {
        method: "GET",
        signal,
    })
    if (!res.ok) {
        throw new Error(`course-data failed (${res.status})`)
    }
    const data = await res.json()
    if (!Array.isArray(data)) {
        throw new Error("course-data returned an unexpected shape")
    }
    return data
}

async function getCountryCode(signal: AbortSignal): Promise<CountryCode> {
    const res = await fetch(`${BASE_URL}/assignment/country-code`, {
        method: "GET",
        signal,
    })
    if (!res.ok) {
        throw new Error(`country-code failed (${res.status})`)
    }
    const data = await res.json()
    if (data?.country_code !== "IN" && data?.country_code !== "US") {
        throw new Error("country-code returned an unexpected shape")
    }
    return data.country_code
}

function formatPrice(course: Course, country: CountryCode): string {
    if (country === "IN") {
        const rupees = course.pricePaise / 100
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
        }).format(rupees)
    }
    const dollars = course.priceUsdCents / 100
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
    }).format(dollars)
}

function CourseCard({
    course,
    country,
    styles,
}: {
    course: Course
    country: CountryCode
    styles: ReturnType<typeof buildStyles>
}) {
    return (
        <div style={styles.card}>
            <div style={styles.cardHeaderRow}>
                <h3 style={styles.courseName}>{course.courseName}</h3>
                {course.refundable && (
                    <span style={styles.badge}>Refundable</span>
                )}
            </div>
            <p style={styles.description}>{course.description}</p>
            <div style={styles.metaRow}>
                <span style={styles.price}>{formatPrice(course, country)}</span>
                <span style={styles.category}>
                    {EXTRA_FIELD_LABEL}: {String(course[EXTRA_FIELD])}
                </span>
            </div>
        </div>
    )
}

export default function CourseGrid(props: CourseGridProps) {
    const { accentColor, rowsPerPage } = props
    const styles = React.useMemo(() => buildStyles(accentColor), [accentColor])

    const containerRef = React.useRef<HTMLDivElement>(null)
    const columns = useContainerColumns(containerRef)
    const pageSize = getPageSize(columns, rowsPerPage)

    const [courses, setCourses] = React.useState<Course[] | null>(null)
    const [courseError, setCourseError] = React.useState<string | null>(null)
    const [country, setCountry] = React.useState<CountryCode | null>(null)
    const [countryFailed, setCountryFailed] = React.useState(false)
    const [loading, setLoading] = React.useState(true)
    const [attempt, setAttempt] = React.useState(0)
    const [page, setPage] = React.useState(0)

    React.useEffect(() => {
        const controller = new AbortController()
        setLoading(true)
        setCourseError(null)
        setCountryFailed(false)
        setPage(0)

        Promise.allSettled([
            getCourses(controller.signal),
            getCountryCode(controller.signal),
        ]).then(([courseResult, countryResult]) => {
            if (controller.signal.aborted) return

            if (courseResult.status === "fulfilled") {
                setCourses(courseResult.value)
            } else {
                setCourseError(
                    courseResult.reason?.message ?? "Something went wrong"
                )
            }

            if (countryResult.status === "fulfilled") {
                setCountry(countryResult.value)
            } else {
                setCountry("US")
                setCountryFailed(true)
            }

            setLoading(false)
        })

        return () => controller.abort()
    }, [attempt])

    React.useEffect(() => {
        setPage(0)
    }, [columns, rowsPerPage])

    if (loading) {
        return (
            <div ref={containerRef} style={styles.container}>
                <CourseGridSkeleton
                    columns={columns}
                    count={getPageSize(columns, rowsPerPage)}
                    styles={styles}
                />
            </div>
        )
    }

    if (courseError || !courses) {
        return (
            <div ref={containerRef} style={styles.container}>
                <div style={styles.stateWrap}>
                    <p style={{ ...styles.stateTitle, color: theme.errorText }}>
                        Couldn't load courses
                    </p>
                    <p style={styles.stateSubtitle}>
                        Something went wrong. Try again.
                    </p>
                    <button
                        style={styles.retryButton}
                        onClick={() => setAttempt((n) => n + 1)}
                    >
                        Try again
                    </button>
                </div>
            </div>
        )
    }

    if (courses.length === 0) {
        return (
            <div ref={containerRef} style={styles.container}>
                <div style={styles.stateWrap}>
                    <p style={styles.stateTitle}>
                        No courses available right now
                    </p>
                    <p style={styles.stateSubtitle}>Check back soon.</p>
                </div>
            </div>
        )
    }

    const totalPages = Math.max(1, Math.ceil(courses.length / pageSize))
    const currentPage = Math.min(page, totalPages - 1)
    const visibleCourses = courses.slice(
        currentPage * pageSize,
        currentPage * pageSize + pageSize
    )

    return (
        <div ref={containerRef} style={styles.container}>
            {countryFailed && (
                <p style={styles.notice}>
                    Prices shown in USD since we could not confirm your region
                    this time.
                </p>
            )}
            <div style={styles.grid(columns)}>
                {visibleCourses.map((course) => (
                    <CourseCard
                        key={course.courseCode}
                        course={course}
                        country={country as CountryCode}
                        styles={styles}
                    />
                ))}
            </div>
            {totalPages > 1 && (
                <div style={styles.pagination}>
                    <button
                        style={styles.pageButton(currentPage === 0)}
                        onClick={() => setPage((p) => Math.max(0, p - 1))}
                        disabled={currentPage === 0}
                    >
                        Prev
                    </button>
                    <span style={styles.pageIndicator}>
                        Page {currentPage + 1} of {totalPages}
                    </span>
                    <button
                        style={styles.pageButton(
                            currentPage === totalPages - 1
                        )}
                        onClick={() =>
                            setPage((p) => Math.min(totalPages - 1, p + 1))
                        }
                        disabled={currentPage === totalPages - 1}
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    )
}

addPropertyControls(CourseGrid, {
    accentColor: {
        type: ControlType.Color,
        title: "Accent Color",
        defaultValue: "#0099FF",
    },
    rowsPerPage: {
        type: ControlType.Number,
        title: "Rows Per Page",
        min: 1,
        max: 5,
        step: 1,
        defaultValue: 2,
    },
})
