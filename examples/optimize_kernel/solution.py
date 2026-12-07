"""Candidate 3x3 periodic weighted stencil kernel."""
def convolve(grid):
    height = len(grid)
    width = len(grid[0]) if height else 0
    out = [[0.0] * width for _ in range(height)]
    weights = ((1, 2, 1), (2, 4, 2), (1, 2, 1))
    for y in range(height):
        ym, yp = (y - 1) % height, (y + 1) % height
        for x in range(width):
            xm, xp = (x - 1) % width, (x + 1) % width
            out[y][x] = (grid[ym][xm] + 2*grid[ym][x] + grid[ym][xp] +
                         2*grid[y][xm] + 4*grid[y][x] + 2*grid[y][xp] +
                         grid[yp][xm] + 2*grid[yp][x] + grid[yp][xp]) / 16.0
    return out
