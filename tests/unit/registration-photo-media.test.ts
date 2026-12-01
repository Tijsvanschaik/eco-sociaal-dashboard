import { describe, expect, it } from "vitest";

import { shouldUnoptimizeMediaUrl } from "@/lib/media/registration-photo";

describe("shouldUnoptimizeMediaUrl", () => {
  it("keeps local and public-bucket URLs optimized", () => {
    expect(shouldUnoptimizeMediaUrl("/assets/category-defaults/energie.jpg")).toBe(false);
    expect(shouldUnoptimizeMediaUrl("/brand/beeldmerk-ecosociaal-groen.png")).toBe(false);
    expect(
      shouldUnoptimizeMediaUrl(
        "https://abc.supabase.co/storage/v1/object/public/category-defaults/org/cat.jpg",
      ),
    ).toBe(false);
  });

  it("unoptimizes signed URLs and ephemeral previews", () => {
    expect(
      shouldUnoptimizeMediaUrl(
        "https://abc.supabase.co/storage/v1/object/sign/registrations/a.jpg?token=abc",
      ),
    ).toBe(true);
    expect(shouldUnoptimizeMediaUrl("https://cdn.example/photo.jpg?token=xyz")).toBe(true);
    expect(shouldUnoptimizeMediaUrl("blob:http://localhost/1")).toBe(true);
    expect(shouldUnoptimizeMediaUrl("data:image/png;base64,aaa")).toBe(true);
    expect(shouldUnoptimizeMediaUrl("")).toBe(true);
  });
});
