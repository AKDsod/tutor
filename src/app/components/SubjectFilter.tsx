"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { LuSearch, LuFilter, LuList } from "react-icons/lu";
import React, { useState } from "react";

interface SubjectFilterProps {
  uniqueSubjects?: string[];
}

export default function SubjectFilter({ uniqueSubjects = [] }: SubjectFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const initialQuery = searchParams.get("query") || "";
  const [searchTerm, setSearchTerm] = useState(initialQuery);

  // ส่งค่าค้นหา (พิมพ์เอง)
  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = searchTerm.trim();
    const params = new URLSearchParams(searchParams.toString());

    if (trimmed !== "") {
      params.set("query", trimmed);
    } else {
      params.delete("query");
    }

    router.push(`${pathname}?${params.toString()}`);
  };

  // เมื่อคลิกเลือกวิชาจาก Dropdown
  const handleSelectSubject = (subject: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (subject === "ALL") {
      // แสดงทั้งหมด
      params.delete("query");
    } else {
      params.set("query", subject);
    }

    router.push(`${pathname}?${params.toString()}`);
    setSearchTerm(subject === "ALL" ? "" : subject);
  };

  return (
    <div className="flex items-center space-x-2">

      {/* Dropdown รายชื่อวิชา */}
      <div>
        <select
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm shadow-sm"
          value={searchTerm || "ALL"}
          onChange={(e) => handleSelectSubject(e.target.value)}
        >
          <option value="ALL">📚 แสดงทุกวิชา</option>
          {uniqueSubjects.map((sub, i) => (
            <option key={i} value={sub}>
              {sub}
            </option>
          ))}
        </select>
      </div>

      {/* ช่องค้นหาแบบพิมพ์เอง */}
      <form onSubmit={handleSearch} className="flex items-center space-x-2">
        <div className="relative">
          <input
            type="text"
            placeholder="ค้นหาวิชา..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm 
                       focus:ring-indigo-500 focus:border-indigo-500 shadow-sm w-36 sm:w-48"
          />
          <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
        </div>

        <button
          type="submit"
          className="flex items-center bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm shadow-md hover:bg-indigo-700"
        >
          <LuFilter className="mr-2" /> ค้นหา
        </button>
      </form>

    </div>
  );
}
