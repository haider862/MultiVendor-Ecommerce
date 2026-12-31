// Text a visitor types is searched as it is written, so signs like ( + * are
// not read as a search pattern.
export default (text) => {
    if (typeof text !== 'string') return ''
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
