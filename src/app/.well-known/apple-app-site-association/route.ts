import { NextResponse } from "next/server";

const association = {
  applinks: {
    apps: [],
    details: [
      {
        appID: "V5AT5QWJ6R.com.mandavpanchang.app",
        paths: ["*"],
      },
    ],
  },
};

export function GET() {
  return NextResponse.json(association, {
    headers: {
      "content-type": "application/json",
    },
  });
}
