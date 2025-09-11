import React, { forwardRef } from 'react';

type Variant = 'primary' | 'secondary' | 'tertiary';
type Size = 's' | 'm' | 'l';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  /** .btn-primary / .btn-secondary / .btn-tertiary */
  variant?: Variant;
  /** h-s / h-m / h-l + 글자 크기 토큰 */
  size?: Size;
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'm', children, ...rest }, ref) => {
    const variantClass =
      variant === 'primary'
        ? 'btn-primary'
        : variant === 'secondary'
          ? 'btn-secondary'
          : 'btn-tertiary';

    // index.css의 사이즈 토큰(h-s/m/l, button-1/2/3)을 함께 사용
    const sizeClass =
      size === 's'
        ? 'h-s button-3'
        : size === 'l'
          ? 'h-l button-1'
          : 'h-m button-2';

    const merged = ['btn', variantClass, sizeClass, className]
      .filter(Boolean)
      .join(' ');

    return (
      <button ref={ref} className={merged} {...rest}>
        {children}
      </button>
    );
  },
);
Button.displayName = 'Button';

export default Button;
