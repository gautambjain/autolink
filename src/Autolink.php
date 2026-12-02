<?php

namespace Gautambjain\Autolink;

use Flarum\Database\AbstractModel;

/**
 * @property int $id
 * @property string $keyword
 * @property string $link
 * @property \Carbon\Carbon|null $created_at
 */
class Autolink extends AbstractModel
{
    protected $table = 'autolink';

    protected $casts = ['created_at' => 'datetime'];

    /**
     * Trim a keyword or phrase and collapse runs of whitespace.
     */
    public static function normalizeKeyword(string $keyword): string
    {
        return trim(preg_replace('/\s+/u', ' ', $keyword) ?? $keyword);
    }
}
