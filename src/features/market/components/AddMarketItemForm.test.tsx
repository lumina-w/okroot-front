import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { AddMarketItemForm } from "./AddMarketItemForm";

describe("AddMarketItemForm", () => {
  it("renders input and button", () => {
    render(<AddMarketItemForm onAdd={vi.fn()} />);
    expect(screen.getByPlaceholderText("Nombre del producto")).toBeDefined();
    expect(screen.getByText("Agregar")).toBeDefined();
  });

  it("disables submit when input is empty", () => {
    render(<AddMarketItemForm onAdd={vi.fn()} />);
    const btn = screen.getByText("Agregar");
    expect(btn).toBeDisabled();
  });

  it("enables submit when input has text", () => {
    render(<AddMarketItemForm onAdd={vi.fn()} />);
    const input = screen.getByPlaceholderText("Nombre del producto");
    fireEvent.change(input, { target: { value: "Tomates" } });
    const btn = screen.getByText("Agregar");
    expect(btn).not.toBeDisabled();
  });

  it("calls onAdd with name and resets input on success", async () => {
    const onAdd = vi.fn().mockResolvedValue(undefined);
    render(<AddMarketItemForm onAdd={onAdd} />);
    const input = screen.getByPlaceholderText("Nombre del producto");
    fireEvent.change(input, { target: { value: "Tomates" } });
    fireEvent.click(screen.getByText("Agregar"));
    await waitFor(() => expect(onAdd).toHaveBeenCalledWith("Tomates", undefined));
    expect(input).toHaveValue("");
  });

  it("calls onAdd with category when selected", async () => {
    const onAdd = vi.fn().mockResolvedValue(undefined);
    render(<AddMarketItemForm onAdd={onAdd} />);
    const input = screen.getByPlaceholderText("Nombre del producto");
    fireEvent.change(input, { target: { value: "Leche" } });
    const select = screen.getByLabelText("Categoría");
    fireEvent.change(select, { target: { value: "lacteos" } });
    fireEvent.click(screen.getByText("Agregar"));
    await waitFor(() => expect(onAdd).toHaveBeenCalledWith("Leche", "lacteos"));
  });

  it("does not call onAdd when input is only whitespace", () => {
    const onAdd = vi.fn();
    render(<AddMarketItemForm onAdd={onAdd} />);
    const input = screen.getByPlaceholderText("Nombre del producto");
    fireEvent.change(input, { target: { value: "   " } });
    fireEvent.click(screen.getByText("Agregar"));
    expect(onAdd).not.toHaveBeenCalled();
  });
});
