import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { motion, type HTMLMotionProps, type Transition, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

const POPUP_OPEN_SPRING: Transition = { type: "spring", stiffness: 430, damping: 30, mass: 0.82 }
const POPUP_CLOSE_SPRING: Transition = { type: "spring", stiffness: 540, damping: 36, mass: 0.74 }

function Popover({ ...props }: PopoverPrimitive.Root.Props) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

function PopoverTrigger({ ...props }: PopoverPrimitive.Trigger.Props) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

function PopoverContent({
  className,
  align = "center",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<
    PopoverPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  >) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <PopoverPrimitive.Portal keepMounted>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn(
            "z-50 flex w-72 origin-(--transform-origin) flex-col gap-2.5 rounded-lg bg-popover p-2.5 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden",
            className
          )}
          render={(renderProps, state) => (
            <motion.div
              {...(renderProps as HTMLMotionProps<"div">)}
              initial={false}
              animate={
                shouldReduceMotion
                  ? { opacity: state.open ? 1 : 0 }
                  : {
                      opacity: state.open ? 1 : 0,
                      scale: state.open ? 1 : 0.96,
                      y: state.open ? 0 : 6,
                    }
              }
              transition={
                shouldReduceMotion
                  ? {
                      duration: state.open ? 0.14 : 0.1,
                      ease: "easeOut",
                    }
                  : state.open
                    ? POPUP_OPEN_SPRING
                    : POPUP_CLOSE_SPRING
              }
            />
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-0.5 text-sm", className)}
      {...props}
    />
  )
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("font-medium", className)}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
