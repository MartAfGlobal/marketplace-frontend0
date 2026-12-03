"use client";
import Link from "next/link";
import Image from "next/image";

import Logo from "@/assets/Logos/Digital/SVGs/Logo-horizontal-white-no-tagline.svg"

export default function DashBoardHeadrLogo() {
  return (
    <nav className="w-fit h-fit">
      <Link href={"/dashboard/seller/overview"} className="flex items-center w-full max-w-37.25">
        <Image src={Logo} alt="Martaf" width={150} height={58} className="hidden md:block"/>
        <Image src={Logo} alt="Martaf" width={110} height={43} className="md:hidden"/>
      </Link>
    </nav>
  );
}
