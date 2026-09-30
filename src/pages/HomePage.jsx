"use client"

import { useState, useRef } from "react"
import HomeMap from "../components/HomePage/HomeMap"

export default function HomePage() {

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div className="h-full w-full">
        <HomeMap/>
      </div>
    </div>
  )
}
