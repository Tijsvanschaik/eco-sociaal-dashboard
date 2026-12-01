import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RegistrationPlaceholder } from "@/components/dashboard/registration-placeholder";
import { REGISTRATION_BRAND_FALLBACK_SRC } from "@/lib/categories/default-photo";

describe("<RegistrationPlaceholder />", () => {
  it("renders the brand fallback when no category default is set", () => {
    const { container } = render(<RegistrationPlaceholder color="#16a34a" id="abc-123" />);
    const img = container.querySelector(`img[src="${REGISTRATION_BRAND_FALLBACK_SRC}"]`);
    expect(img).toBeTruthy();
    expect(container.innerHTML).not.toContain("picsum.photos");
  });

  it("renders a category default photo when provided", () => {
    const { container } = render(
      <RegistrationPlaceholder
        color="#16a34a"
        defaultPhotoUrl="/assets/category-defaults/energie.jpg"
        id="abc-123"
      />,
    );
    const img = container.querySelector('img[src="/assets/category-defaults/energie.jpg"]');
    expect(img).toBeTruthy();
    expect(container.querySelector(`img[src="${REGISTRATION_BRAND_FALLBACK_SRC}"]`)).toBeNull();
  });
});
