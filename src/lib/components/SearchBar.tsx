import { forwardRef, type InputHTMLAttributes } from "react";
import { Input } from "./Input";
import { IconSearch } from "./icons/IconSearch";

export interface SearchBarProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
    small?: boolean;
    width?: string;
    className?: string;
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(function SearchBar(
    { small = false, width, className, style, ...rest },
    ref
) {
    return (
        <div className="search-bar" style={{ width, ...style }} role="search">
            <Input
                ref={ref}
                small={small}
                width="100%"
                type="search"
                className={className}
                leading={<IconSearch />}
                {...rest}
            />
        </div>
    );
});

export default SearchBar;
