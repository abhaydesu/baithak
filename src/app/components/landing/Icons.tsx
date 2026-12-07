"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ArrowRightIcon,
  BellIcon,
  ChevronDownIcon,
  CompassIcon,
  EditIcon,
  EyeIcon,
  FileTextIcon,
  HeartIcon,
  LockIcon,
  MessageSquareIcon,
  MinusIcon,
  MoonIcon,
  PhoneIcon,
  PlayIcon,
  PlusIcon,
  SparklesIcon,
  SunIcon,
  UsersIcon,
  ZapIcon,
} from "../icons/bubbly-icons";

/* Icons from the interract sets (src/app/components/icons). Each one plays
   its little animation while its whole parent is hovered or focused, not
   just the icon itself. */

type IconState = "rest" | "hover";

export function useHoverState() {
  const [state, setState] = useState<IconState>("rest");
  const on = () => setState("hover");
  const off = () => setState("rest");
  return [state, { onPointerEnter: on, onPointerLeave: off, onFocus: on, onBlur: off }] as const;
}

const BUBBLY = {
  sparkles: SparklesIcon,
  eye: EyeIcon,
  edit: EditIcon,
  zap: ZapIcon,
  play: PlayIcon,
  compass: CompassIcon,
  bell: BellIcon,
  message: MessageSquareIcon,
  minus: MinusIcon,
  plus: PlusIcon,
  phone: PhoneIcon,
  lock: LockIcon,
  users: UsersIcon,
  heart: HeartIcon,
  file: FileTextIcon,
  arrow: ArrowRightIcon,
  down: ChevronDownIcon,
  sun: SunIcon,
  moon: MoonIcon,
};
export type BubblyName = keyof typeof BUBBLY;

export function Bubbly({
  name,
  state,
  size = 20,
  shine,
  className,
  style,
}: {
  name: BubblyName;
  state?: IconState;
  size?: number;
  /** The glossy highlight; on by default */
  shine?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const Icon = BUBBLY[name];
  return <Icon size={size} state={state} shine={shine} className={className} style={style} />;
}

/** A call-to-action link whose arrow glides on hover. */
export function CtaLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  const [state, hover] = useHoverState();
  return (
    <Link href={href} className={className} {...hover}>
      {children}
      <Bubbly name="arrow" state={state} size={20} />
    </Link>
  );
}

/** A big footer link: a bubbly icon in a seat colour, then the label. */
export function FooterLink({
  href,
  icon,
  color,
  children,
}: {
  href: string;
  icon: BubblyName;
  color: string;
  children: React.ReactNode;
}) {
  const [state, hover] = useHoverState();
  return (
    <Link href={href} className="lp-foot-link" {...hover}>
      <Bubbly name={icon} state={state} size={30} style={{ color }} />
      {children}
    </Link>
  );
}
