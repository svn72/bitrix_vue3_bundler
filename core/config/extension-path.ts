const getBasePath = (path: string, out_dir: string): string => {

    // find extension root
    const matched = path.match(/(\/(local|bitrix)\/js\/[^/]+\/[^/]+)/i)

    if (matched) {
        return `${matched[0]}/${out_dir}/`;
    }

    return `./${out_dir}/`
}

export {getBasePath}