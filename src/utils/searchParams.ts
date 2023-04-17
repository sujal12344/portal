const searchParams = {
    get: (search: string, name: string): string | null => new URLSearchParams(decodeURIComponent(search)).get(name),

    set: (search: string, params: Record<string, string | number>): string => {
        const newSearchParams = new URLSearchParams(decodeURIComponent(search));

        Object.entries(params).forEach(([name, value]) => {
            if (value != null) {
                newSearchParams.set(name, String(value));
            } else {
                newSearchParams.delete(name);
            }
        });

        return newSearchParams.toString();
    },

    delete: (search: string, ...names: string[]): string => {
        const newSearchParams = new URLSearchParams(decodeURIComponent(search));

        names.forEach((name) => newSearchParams.delete(name));

        return newSearchParams.toString();
    },
};

export default searchParams;
